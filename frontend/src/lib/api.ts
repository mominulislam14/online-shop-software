export const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_BASE_URL ?? "http://127.0.0.1:8000/api";

export type Category = {
  id: number;
  name: string;
  parent: number | null;
  parent_name: string | null;
  image: string | null;
};

export type Product = {
  id: number;
  category: number;
  category_name: string;
  name: string;
  price: string;
  old_price: string | null;
  image: string | null;
  description: string;
  stock: number;
  is_active: boolean;
  created_at: string;
};

export async function getCategories(): Promise<Category[]> {
  const response = await fetch(`${API_BASE_URL}/categories/`, {
    cache: "no-store",
  });
  if (!response.ok) {
    throw new Error("Failed to load categories.");
  }
  return response.json();
}

export async function getProducts(params?: {
  category?: string;
  search?: string;
  ordering?: "price" | "-price" | "created_at" | "-created_at";
  inStock?: boolean;
}, token?: string | null): Promise<Product[]> {
  const query = new URLSearchParams();
  if (params?.category) {
    query.set("category", params.category);
  }
  if (params?.search) {
    query.set("search", params.search);
  }
  if (params?.ordering) {
    query.set("ordering", params.ordering);
  }
  if (params?.inStock) {
    query.set("in_stock", "1");
  }

  const response = await fetch(
    `${API_BASE_URL}/products/?${query.toString()}`,
    { cache: "no-store", headers: token ? { Authorization: `Token ${token}` } : undefined },
  );
  if (!response.ok) {
    throw new Error("Failed to load products.");
  }
  return response.json();
}

export type OwnerOverview = {
  date: string;
  today_order_count: number;
  today_sales: string;
  product_count: number;
  low_stock_products: Product[];
  recent_orders: Order[];
};

async function apiError(response: Response): Promise<string> {
  try {
    const body = await response.json();
    if (typeof body?.detail === "string") return body.detail;
  } catch { /* Keep the generic message. */ }
  return `Request failed (${response.status}).`;
}

export async function getOwnerOverview(token: string): Promise<OwnerOverview> {
  const response = await fetch(`${API_BASE_URL}/owner/overview/`, { headers: { Authorization: `Token ${token}` }, cache: "no-store" });
  if (!response.ok) throw new Error(await apiError(response));
  return response.json();
}

export async function saveProduct(data: FormData, token: string, id?: number): Promise<Product> {
  const response = await fetch(`${API_BASE_URL}/products/${id ? `${id}/` : ""}`, { method: id ? "PATCH" : "POST", headers: { Authorization: `Token ${token}` }, body: data });
  if (!response.ok) throw new Error(await apiError(response));
  return response.json();
}

export async function deleteProduct(id: number, token: string): Promise<void> {
  const response = await fetch(`${API_BASE_URL}/products/${id}/`, {
    method: "DELETE",
    headers: { Authorization: `Token ${token}` },
  });
  if (!response.ok) throw new Error(await apiError(response));
}

export async function saveCategory(data: { name: string; parent: number | null }, token: string, id?: number): Promise<Category> {
  const response = await fetch(`${API_BASE_URL}/categories/${id ? `${id}/` : ""}`, { method: id ? "PATCH" : "POST", headers: { Authorization: `Token ${token}`, "Content-Type": "application/json" }, body: JSON.stringify(data) });
  if (!response.ok) throw new Error(await apiError(response));
  return response.json();
}

export async function updateOrderStatus(id: number, status: string, token: string): Promise<Order> {
  const response = await fetch(`${API_BASE_URL}/orders/${id}/status/`, { method: "PATCH", headers: { Authorization: `Token ${token}`, "Content-Type": "application/json" }, body: JSON.stringify({ status }) });
  if (!response.ok) throw new Error(await apiError(response));
  return response.json();
}

export async function saveShopSettings(data: FormData, token: string): Promise<void> {
  const response = await fetch(`${API_BASE_URL}/shop-settings/`, { method: "PATCH", headers: { Authorization: `Token ${token}` }, body: data });
  if (!response.ok) throw new Error(await apiError(response));
}


export async function getProduct(id: string): Promise<Product | null> {
  const response = await fetch(`${API_BASE_URL}/products/${id}/`, {
    cache: "no-store",
  });
  if (response.status === 404) {
    return null;
  }
  if (!response.ok) {
    throw new Error("Failed to load product.");
  }
  return response.json();
}


export type OrderItem = {
  id: number;
  product: number;
  product_name: string;
  quantity: number;
  price: string;
  subtotal: string;
};

export type Order = {
  id: number;
  customer_name: string;
  phone: string;
  address: string;
  total_amount: string;
  delivery_charge: string;
  status: string;
  status_display: string;
  items: OrderItem[];
  created_at: string;
};

export async function createOrder(
  data: {
    customer_name: string;
    phone: string;
    address: string;
    items: { product: number; quantity: number }[];
  },
  token?: string | null,
): Promise<Order> {
  const response = await fetch(`${API_BASE_URL}/orders/`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Token ${token}` } : {}),
    },
    body: JSON.stringify(data),
  });
  if (!response.ok) {
    let message = "Failed to place order.";
    try {
      const errorData = await response.json();
      if (typeof errorData?.detail === "string") {
        message = errorData.detail;
      }
    } catch {
      message = "Failed to place order.";
    }
    throw new Error(message);
  }
  return response.json();
}

export async function getMyOrders(token: string): Promise<Order[]> {
  const response = await fetch(`${API_BASE_URL}/orders/`, {
    headers: { Authorization: `Token ${token}` },
    cache: "no-store",
  });
  if (!response.ok) {
    throw new Error("Failed to load orders.");
  }
  return response.json();
}
