import { Hono } from "hono";
import { z } from "zod";

const app = new Hono();

// Shipping rate per kilometer (in IDR)
const RATE_PER_KM = 3000;
const BASE_FEE = 5000;

// ─── POST /api/shipping/calculate ─────────────────────
// Mock shipping cost calculation based on distance
app.post("/calculate", async (c) => {
  const schema = z.object({
    originLat: z.number(),
    originLng: z.number(),
    destinationLat: z.number(),
    destinationLng: z.number(),
  });

  const body = await c.req.json();
  const parsed = schema.safeParse(body);

  if (!parsed.success) {
    return c.json({ error: "Validation failed", details: parsed.error.flatten() }, 400);
  }

  const { originLat, originLng, destinationLat, destinationLng } = parsed.data;

  // Haversine formula for distance calculation
  const R = 6371; // Earth radius in km
  const dLat = toRad(destinationLat - originLat);
  const dLng = toRad(destinationLng - originLng);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(originLat)) *
      Math.cos(toRad(destinationLat)) *
      Math.sin(dLng / 2) *
      Math.sin(dLng / 2);
  const cVal = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  const distance = R * cVal;

  // Calculate cost
  const cost = Math.round(BASE_FEE + distance * RATE_PER_KM);

  return c.json({
    distanceKm: Math.round(distance * 10) / 10,
    shippingCost: cost,
    estimatedMinutes: Math.round(distance * 5 + 15), // rough estimate
  });
});

function toRad(deg: number): number {
  return deg * (Math.PI / 180);
}

export default app;
