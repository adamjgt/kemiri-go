// ─── API Response Types ──────────────────────────────

export type Category = {
  id: number;
  name: string;
  icon: string;
};

export type Market = {
  id: number;
  name: string;
  address: string;
  latitude: number;
  longitude: number;
};

export type Product = {
  id: number;
  name: string;
  categoryId: number;
  marketId: number;
  price: number;
  unit: string;
  stockStatus: "tersedia" | "menipis" | "habis";
  image: string;
  category: Category;
  market: Market;
};

export type OrderItem = {
  id: number;
  orderId: number;
  productId: number;
  quantity: number;
  price: number;
  replacementProductId: number | null;
  replacementStatus: "none" | "pending" | "accepted" | "refunded";
  product?: Product;
};

export type Order = {
  id: number;
  customerName: string;
  customerPhone: string;
  address: string;
  latitude: number | null;
  longitude: number | null;
  status: "pending" | "paid" | "shopping" | "delivering" | "completed" | "cancelled";
  totalAmount: number;
  shippingCost: number;
  paymentMethod: string | null;
  createdAt: string;
  updatedAt: string;
  items?: OrderItem[];
};

export type CreateOrderPayload = {
  customerName: string;
  customerPhone: string;
  address: string;
  latitude?: number;
  longitude?: number;
  shippingCost: number;
  paymentMethod:
    | "qris"
    | "gopay"
    | "ovo"
    | "dana"
    | "shopeepay"
    | "va_bca"
    | "va_mandiri"
    | "va_bni"
    | "va_bri";
  items: { productId: number; quantity: number }[];
};

export type CreateOrderResponse = {
  order: Order;
  items: OrderItem[];
};

export type ShippingResult = {
  distanceKm: number;
  shippingCost: number;
  estimatedMinutes: number;
};

export type PaymentResponse = {
  message: string;
  order: Order;
};
