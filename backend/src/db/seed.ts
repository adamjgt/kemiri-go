import { db } from "./index";
import { markets, categories, products, orders, orderItems } from "./schema";

async function seed() {
  console.log("🌱 Seeding database...");

  console.log("🧹 Clearing existing data...");
  await db.delete(orderItems);
  await db.delete(orders);
  await db.delete(products);
  await db.delete(categories);
  await db.delete(markets);

  // ─── Markets ────────────────────────────────────────
  const insertedMarkets = await db
    .insert(markets)
    .values([
      {
        name: "Pasar Induk Kramat Jati",
        address: "Jl. Raya Bogor KM 27, Kramat Jati, Jakarta Timur",
        latitude: -6.2828,
        longitude: 106.869,
      },
      {
        name: "Pasar Senen",
        address: "Jl. Pasar Senen No.1, Senen, Jakarta Pusat",
        latitude: -6.1754,
        longitude: 106.8445,
      },
      {
        name: "Pasar Minggu",
        address: "Jl. Raya Pasar Minggu, Pasar Minggu, Jakarta Selatan",
        latitude: -6.2935,
        longitude: 106.8437,
      },
      {
        name: "Pasar Induk Cipinang",
        address: "Jl. Cipinang Jaya, Jatinegara, Jakarta Timur",
        latitude: -6.2172,
        longitude: 106.8733,
      },
    ])
    .returning();

  console.log(`  ✅ Inserted ${insertedMarkets.length} markets`);

  // ─── Categories ─────────────────────────────────────
  const insertedCategories = await db
    .insert(categories)
    .values([
      { name: "Sembako", icon: "🌾" },
      { name: "Sayuran", icon: "🥬" },
      { name: "Daging", icon: "🥩" },
      { name: "Ayam", icon: "🍗" },
      { name: "Bumbu", icon: "🌶️" },
      { name: "Ikan", icon: "🐟" },
    ])
    .returning();

  console.log(`  ✅ Inserted ${insertedCategories.length} categories`);

  // Helper to find IDs by name
  const marketId = (name: string) =>
    insertedMarkets.find((m) => m.name === name)!.id;
  const categoryId = (name: string) =>
    insertedCategories.find((c) => c.name === name)!.id;

  // ─── Products ───────────────────────────────────────
  const insertedProducts = await db
    .insert(products)
    .values([
      {
        name: "Ayam Kampung Utuh",
        categoryId: categoryId("Ayam"),
        marketId: marketId("Pasar Induk Kramat Jati"),
        price: 75000,
        unit: "ekor",
        stockStatus: "tersedia",
        image:
          "https://images.unsplash.com/photo-1587595431973-160d0d94add1?w=500&q=80",
      },
      {
        name: "Bawang Merah Brebes",
        categoryId: categoryId("Bumbu"),
        marketId: marketId("Pasar Senen"),
        price: 35000,
        unit: "kg",
        stockStatus: "tersedia",
        image:
          "https://images.unsplash.com/photo-1618512496248-a07fe83aa8cb?w=500&q=80",
      },
      {
        name: "Sayur Bayam Segar",
        categoryId: categoryId("Sayuran"),
        marketId: marketId("Pasar Minggu"),
        price: 5000,
        unit: "ikat",
        stockStatus: "menipis",
        image:
          "https://images.unsplash.com/photo-1576045057995-568f588f82fb?w=500&q=80",
      },
      {
        name: "Daging Sapi Has Dalam",
        categoryId: categoryId("Daging"),
        marketId: marketId("Pasar Induk Kramat Jati"),
        price: 140000,
        unit: "kg",
        stockStatus: "habis",
        image:
          "https://images.unsplash.com/photo-1603048297172-c92544798d5e?w=500&q=80",
      },
      {
        name: "Beras Setra Ramos 5kg",
        categoryId: categoryId("Sembako"),
        marketId: marketId("Pasar Induk Cipinang"),
        price: 70000,
        unit: "sak",
        stockStatus: "tersedia",
        image:
          "https://images.unsplash.com/photo-1586201375761-83865001e31c?w=500&q=80",
      },
      {
        name: "Cabe Rawit Merah",
        categoryId: categoryId("Bumbu"),
        marketId: marketId("Pasar Senen"),
        price: 80000,
        unit: "kg",
        stockStatus: "tersedia",
        image:
          "https://images.unsplash.com/photo-1596633605700-1efc9b49e277?w=500&q=80",
      },
      {
        name: "Kangkung Segar",
        categoryId: categoryId("Sayuran"),
        marketId: marketId("Pasar Minggu"),
        price: 4000,
        unit: "ikat",
        stockStatus: "tersedia",
        image:
          "https://images.unsplash.com/photo-1574316071802-0d684efa7bf5?w=500&q=80",
      },
      {
        name: "Ikan Tongkol Segar",
        categoryId: categoryId("Ikan"),
        marketId: marketId("Pasar Induk Kramat Jati"),
        price: 45000,
        unit: "kg",
        stockStatus: "tersedia",
        image:
          "https://images.unsplash.com/photo-1544551763-46a013bb70d5?w=500&q=80",
      },
      {
        name: "Ayam Broiler Potong",
        categoryId: categoryId("Ayam"),
        marketId: marketId("Pasar Senen"),
        price: 38000,
        unit: "kg",
        stockStatus: "tersedia",
        image:
          "https://images.unsplash.com/photo-1604503468506-a8da13d82571?w=500&q=80",
      },
      {
        name: "Minyak Goreng 2L",
        categoryId: categoryId("Sembako"),
        marketId: marketId("Pasar Induk Cipinang"),
        price: 30000,
        unit: "botol",
        stockStatus: "tersedia",
        image:
          "https://images.unsplash.com/photo-1474979266404-7eaacbcd87c5?w=500&q=80",
      },
    ])
    .returning();

  console.log(`  ✅ Inserted ${insertedProducts.length} products`);
  console.log("\n🎉 Seeding complete!");

  process.exit(0);
}

seed().catch((err) => {
  console.error("❌ Seeding failed:", err);
  process.exit(1);
});
