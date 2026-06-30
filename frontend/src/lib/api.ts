import type {
  Product,
  Category,
  Order,
  CreateOrderPayload,
  CreateOrderResponse,
  ShippingResult,
  PaymentResponse,
} from "./types";

const BASE_URL = "/api";

// ─── Helper ──────────────────────────────────────────

async function fetchJSON<T>(url: string, options?: RequestInit): Promise<T> {
  const res = await fetch(url, {
    headers: { "Content-Type": "application/json" },
    ...options,
  });

  if (!res.ok) {
    const errorBody = await res.json().catch(() => ({}));
    throw new Error(
      (errorBody as { error?: string }).error ||
        `Request failed with status ${res.status}`
    );
  }

  return res.json() as Promise<T>;
}

// ─── Products ────────────────────────────────────────

export async function fetchProducts(
  search?: string,
  category?: string
): Promise<Product[]> {
  const params = new URLSearchParams();
  if (search) params.set("search", search);
  if (category) params.set("category", category);

  const query = params.toString();
  return fetchJSON<Product[]>(`${BASE_URL}/products${query ? `?${query}` : ""}`);
}

export async function fetchProductById(id: number): Promise<Product> {
  return fetchJSON<Product>(`${BASE_URL}/products/${id}`);
}

// ─── Categories ──────────────────────────────────────

export async function fetchCategories(): Promise<Category[]> {
  return fetchJSON<Category[]>(`${BASE_URL}/categories`);
}

// ─── Orders ──────────────────────────────────────────

export async function createOrder(
  data: CreateOrderPayload
): Promise<CreateOrderResponse> {
  return fetchJSON<CreateOrderResponse>(`${BASE_URL}/orders`, {
    method: "POST",
    body: JSON.stringify(data),
  });
}

export async function getOrder(id: number): Promise<Order> {
  return fetchJSON<Order>(`${BASE_URL}/orders/${id}`);
}

export async function payOrder(id: number): Promise<PaymentResponse> {
  return fetchJSON<PaymentResponse>(`${BASE_URL}/orders/${id}/pay`, {
    method: "PATCH",
  });
}

export async function updateOrderStatus(
  id: number,
  status: string
): Promise<Order> {
  return fetchJSON<Order>(`${BASE_URL}/orders/${id}/status`, {
    method: "PATCH",
    body: JSON.stringify({ status }),
  });
}

// ─── Shipping ────────────────────────────────────────

export async function calculateShipping(
  originLat: number,
  originLng: number,
  destinationLat: number,
  destinationLng: number
): Promise<ShippingResult> {
  return fetchJSON<ShippingResult>(`${BASE_URL}/shipping/calculate`, {
    method: "POST",
    body: JSON.stringify({
      originLat,
      originLng,
      destinationLat,
      destinationLng,
    }),
  });
}
