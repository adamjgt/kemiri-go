import { Hono } from "hono";
import { cors } from "hono/cors";
import { logger } from "hono/logger";
import { serve } from "@hono/node-server";
import dotenv from "dotenv";

import productsRouter from "./routes/products";
import ordersRouter from "./routes/orders";
import shippingRouter from "./routes/shipping";

dotenv.config();

const app = new Hono();

// ─── Middleware ───────────────────────────────────────
app.use("*", logger());
app.use(
  "*",
  cors({
    origin: ["http://localhost:5173", "http://localhost:3000"],
    allowMethods: ["GET", "POST", "PATCH", "DELETE", "OPTIONS"],
    allowHeaders: ["Content-Type", "Authorization"],
  })
);

// ─── Routes ──────────────────────────────────────────
app.route("/api", productsRouter);
app.route("/api/orders", ordersRouter);
app.route("/api/shipping", shippingRouter);

// ─── Health Check ────────────────────────────────────
app.get("/", (c) => {
  return c.json({
    name: "PasarCepat API",
    version: "1.0.0",
    status: "running",
    timestamp: new Date().toISOString(),
  });
});

// ─── Start Server ────────────────────────────────────
const port = Number(process.env.PORT) || 3000;

console.log(`\n🚀 PasarCepat API running on http://localhost:${port}`);
console.log(`   📦 Products:  http://localhost:${port}/api/products`);
console.log(`   📋 Orders:    http://localhost:${port}/api/orders`);
console.log(`   🚚 Shipping:  http://localhost:${port}/api/shipping/calculate\n`);

serve({
  fetch: app.fetch,
  port,
});
