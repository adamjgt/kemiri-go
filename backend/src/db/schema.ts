import {
  pgTable,
  serial,
  text,
  integer,
  real,
  timestamp,
  pgEnum,
} from "drizzle-orm/pg-core";
import { relations } from "drizzle-orm";

// ─── Enums ────────────────────────────────────────────

export const stockStatusEnum = pgEnum("stock_status", [
  "tersedia",
  "menipis",
  "habis",
]);

export const orderStatusEnum = pgEnum("order_status", [
  "pending",
  "paid",
  "shopping",
  "delivering",
  "completed",
  "cancelled",
]);

export const replacementStatusEnum = pgEnum("replacement_status", [
  "none",
  "pending",
  "accepted",
  "refunded",
]);

export const paymentMethodEnum = pgEnum("payment_method", [
  "qris",
  "gopay",
  "ovo",
  "dana",
  "shopeepay",
  "va_bca",
  "va_mandiri",
  "va_bni",
  "va_bri",
]);

// ─── Tables ───────────────────────────────────────────

export const markets = pgTable("markets", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  address: text("address").notNull(),
  latitude: real("latitude").notNull(),
  longitude: real("longitude").notNull(),
});

export const categories = pgTable("categories", {
  id: serial("id").primaryKey(),
  name: text("name").notNull().unique(),
  icon: text("icon").notNull(),
});

export const products = pgTable("products", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  categoryId: integer("category_id")
    .notNull()
    .references(() => categories.id),
  marketId: integer("market_id")
    .notNull()
    .references(() => markets.id),
  price: integer("price").notNull(),
  unit: text("unit").notNull(),
  stockStatus: stockStatusEnum("stock_status").notNull().default("tersedia"),
  image: text("image").notNull(),
});

export const orders = pgTable("orders", {
  id: serial("id").primaryKey(),
  customerName: text("customer_name").notNull(),
  customerPhone: text("customer_phone").notNull(),
  address: text("address").notNull(),
  latitude: real("latitude"),
  longitude: real("longitude"),
  status: orderStatusEnum("status").notNull().default("pending"),
  totalAmount: integer("total_amount").notNull(),
  shippingCost: integer("shipping_cost").notNull().default(0),
  paymentMethod: paymentMethodEnum("payment_method"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

export const orderItems = pgTable("order_items", {
  id: serial("id").primaryKey(),
  orderId: integer("order_id")
    .notNull()
    .references(() => orders.id, { onDelete: "cascade" }),
  productId: integer("product_id")
    .notNull()
    .references(() => products.id),
  quantity: integer("quantity").notNull(),
  price: integer("price").notNull(),
  replacementProductId: integer("replacement_product_id").references(
    () => products.id
  ),
  replacementStatus: replacementStatusEnum("replacement_status")
    .notNull()
    .default("none"),
});

// ─── Relations ────────────────────────────────────────

export const marketsRelations = relations(markets, ({ many }) => ({
  products: many(products),
}));

export const categoriesRelations = relations(categories, ({ many }) => ({
  products: many(products),
}));

export const productsRelations = relations(products, ({ one }) => ({
  category: one(categories, {
    fields: [products.categoryId],
    references: [categories.id],
  }),
  market: one(markets, {
    fields: [products.marketId],
    references: [markets.id],
  }),
}));

export const ordersRelations = relations(orders, ({ many }) => ({
  items: many(orderItems),
}));

export const orderItemsRelations = relations(orderItems, ({ one }) => ({
  order: one(orders, {
    fields: [orderItems.orderId],
    references: [orders.id],
  }),
  product: one(products, {
    fields: [orderItems.productId],
    references: [products.id],
  }),
  replacementProduct: one(products, {
    fields: [orderItems.replacementProductId],
    references: [products.id],
  }),
}));
