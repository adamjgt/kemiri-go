import { Hono } from "hono";
import { db } from "../db";
import { categories, products, markets } from "../db/schema";
import { eq, ilike, and } from "drizzle-orm";

const app = new Hono();

// ─── GET /api/categories ──────────────────────────────
app.get("/categories", async (c) => {
  const allCategories = await db.select().from(categories);
  return c.json(allCategories);
});

// ─── GET /api/markets ─────────────────────────────────
app.get("/markets", async (c) => {
  const allMarkets = await db.select().from(markets);
  return c.json(allMarkets);
});

// ─── GET /api/products ────────────────────────────────
// Supports ?search=keyword and ?category=categoryName
app.get("/products", async (c) => {
  const search = c.req.query("search");
  const category = c.req.query("category");

  const conditions = [];

  if (search) {
    conditions.push(ilike(products.name, `%${search}%`));
  }

  if (category) {
    // First find the category ID
    const cat = await db
      .select()
      .from(categories)
      .where(eq(categories.name, category))
      .limit(1);

    if (cat.length > 0) {
      conditions.push(eq(products.categoryId, cat[0].id));
    }
  }

  const result = await db.query.products.findMany({
    where: conditions.length > 0 ? and(...conditions) : undefined,
    with: {
      category: true,
      market: true,
    },
  });

  return c.json(result);
});

// ─── GET /api/products/:id ────────────────────────────
app.get("/products/:id", async (c) => {
  const id = Number(c.req.param("id"));

  if (isNaN(id)) {
    return c.json({ error: "Invalid product ID" }, 400);
  }

  const product = await db.query.products.findFirst({
    where: eq(products.id, id),
    with: {
      category: true,
      market: true,
    },
  });

  if (!product) {
    return c.json({ error: "Product not found" }, 404);
  }

  return c.json(product);
});

export default app;
