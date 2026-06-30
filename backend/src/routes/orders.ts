import { Hono } from "hono";
import { z } from "zod";
import { db } from "../db";
import { orders, orderItems, products } from "../db/schema";
import { eq } from "drizzle-orm";

const app = new Hono();

// ─── Validation Schemas ───────────────────────────────

const createOrderSchema = z.object({
  customerName: z.string().min(1),
  customerPhone: z.string().min(8),
  address: z.string().min(5),
  latitude: z.number().optional(),
  longitude: z.number().optional(),
  shippingCost: z.number().min(0),
  paymentMethod: z.enum([
    "qris",
    "gopay",
    "ovo",
    "dana",
    "shopeepay",
    "va_bca",
    "va_mandiri",
    "va_bni",
    "va_bri",
  ]),
  items: z.array(
    z.object({
      productId: z.number(),
      quantity: z.number().min(1),
    })
  ).min(1),
});

const updateStatusSchema = z.object({
  status: z.enum([
    "pending",
    "paid",
    "shopping",
    "delivering",
    "completed",
    "cancelled",
  ]),
});

// ─── POST /api/orders ─────────────────────────────────
app.post("/", async (c) => {
  const body = await c.req.json();
  const parsed = createOrderSchema.safeParse(body);

  if (!parsed.success) {
    return c.json({ error: "Validation failed", details: parsed.error.flatten() }, 400);
  }

  const data = parsed.data;

  // Fetch product prices to calculate total
  const productIds = data.items.map((item) => item.productId);
  const productRecords = await db
    .select()
    .from(products)
    .where(
      // Use 'in' for multiple IDs
      productIds.length === 1
        ? eq(products.id, productIds[0])
        : undefined as any // Will be handled below
    );

  // Better approach: fetch all products and filter
  const allProducts = await db.select().from(products);
  const productMap = new Map(allProducts.map((p) => [p.id, p]));

  // Calculate total
  let totalAmount = 0;
  const orderItemsData = data.items.map((item) => {
    const product = productMap.get(item.productId);
    if (!product) {
      throw new Error(`Product ${item.productId} not found`);
    }
    const lineTotal = product.price * item.quantity;
    totalAmount += lineTotal;
    return {
      productId: item.productId,
      quantity: item.quantity,
      price: product.price,
    };
  });

  // Create order
  const [newOrder] = await db
    .insert(orders)
    .values({
      customerName: data.customerName,
      customerPhone: data.customerPhone,
      address: data.address,
      latitude: data.latitude ?? null,
      longitude: data.longitude ?? null,
      totalAmount: totalAmount,
      shippingCost: data.shippingCost,
      paymentMethod: data.paymentMethod,
      status: "pending",
    })
    .returning();

  // Create order items
  const insertedItems = await db
    .insert(orderItems)
    .values(
      orderItemsData.map((item) => ({
        ...item,
        orderId: newOrder.id,
      }))
    )
    .returning();

  return c.json(
    {
      order: newOrder,
      items: insertedItems,
    },
    201
  );
});

// ─── GET /api/orders/:id ──────────────────────────────
app.get("/:id", async (c) => {
  const id = Number(c.req.param("id"));

  if (isNaN(id)) {
    return c.json({ error: "Invalid order ID" }, 400);
  }

  const order = await db.query.orders.findFirst({
    where: eq(orders.id, id),
    with: {
      items: {
        with: {
          product: {
            with: {
              category: true,
              market: true,
            },
          },
        },
      },
    },
  });

  if (!order) {
    return c.json({ error: "Order not found" }, 404);
  }

  return c.json(order);
});

// ─── PATCH /api/orders/:id/status ─────────────────────
app.patch("/:id/status", async (c) => {
  const id = Number(c.req.param("id"));
  const body = await c.req.json();
  const parsed = updateStatusSchema.safeParse(body);

  if (isNaN(id)) {
    return c.json({ error: "Invalid order ID" }, 400);
  }

  if (!parsed.success) {
    return c.json({ error: "Validation failed", details: parsed.error.flatten() }, 400);
  }

  const [updated] = await db
    .update(orders)
    .set({ status: parsed.data.status, updatedAt: new Date() })
    .where(eq(orders.id, id))
    .returning();

  if (!updated) {
    return c.json({ error: "Order not found" }, 404);
  }

  return c.json(updated);
});

// ─── PATCH /api/orders/:id/pay ────────────────────────
// Mock payment — just moves status from 'pending' to 'paid'
app.patch("/:id/pay", async (c) => {
  const id = Number(c.req.param("id"));

  if (isNaN(id)) {
    return c.json({ error: "Invalid order ID" }, 400);
  }

  const order = await db.query.orders.findFirst({
    where: eq(orders.id, id),
  });

  if (!order) {
    return c.json({ error: "Order not found" }, 404);
  }

  if (order.status !== "pending") {
    return c.json({ error: `Cannot pay an order with status '${order.status}'` }, 400);
  }

  const [updated] = await db
    .update(orders)
    .set({ status: "paid", updatedAt: new Date() })
    .where(eq(orders.id, id))
    .returning();

  return c.json({ message: "Payment successful (mock)", order: updated });
});

// ─── PATCH /api/orders/:id/items/:itemId/replace ──────
// Shopper reports an item is out of stock and suggests replacement
app.patch("/:id/items/:itemId/replace", async (c) => {
  const orderId = Number(c.req.param("id"));
  const itemId = Number(c.req.param("itemId"));

  const body = await c.req.json();
  const schema = z.object({ replacementProductId: z.number() });
  const parsed = schema.safeParse(body);

  if (isNaN(orderId) || isNaN(itemId)) {
    return c.json({ error: "Invalid IDs" }, 400);
  }

  if (!parsed.success) {
    return c.json({ error: "Validation failed", details: parsed.error.flatten() }, 400);
  }

  const [updated] = await db
    .update(orderItems)
    .set({
      replacementProductId: parsed.data.replacementProductId,
      replacementStatus: "pending",
    })
    .where(eq(orderItems.id, itemId))
    .returning();

  if (!updated) {
    return c.json({ error: "Order item not found" }, 404);
  }

  return c.json(updated);
});

// ─── PATCH /api/orders/:id/items/:itemId/replacement-response ──
// Buyer accepts or rejects the suggested replacement
app.patch("/:id/items/:itemId/replacement-response", async (c) => {
  const itemId = Number(c.req.param("itemId"));

  const body = await c.req.json();
  const schema = z.object({ accept: z.boolean() });
  const parsed = schema.safeParse(body);

  if (isNaN(itemId)) {
    return c.json({ error: "Invalid item ID" }, 400);
  }

  if (!parsed.success) {
    return c.json({ error: "Validation failed", details: parsed.error.flatten() }, 400);
  }

  const newStatus = parsed.data.accept ? "accepted" : "refunded";

  const [updated] = await db
    .update(orderItems)
    .set({
      replacementStatus: newStatus,
      // If refunded, clear the replacement product
      ...(newStatus === "refunded" ? { replacementProductId: null } : {}),
    })
    .where(eq(orderItems.id, itemId))
    .returning();

  if (!updated) {
    return c.json({ error: "Order item not found" }, 404);
  }

  return c.json({ message: `Replacement ${newStatus}`, item: updated });
});

export default app;
