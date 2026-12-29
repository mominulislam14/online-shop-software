"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";

import OwnerDashboard from "@/components/owner/OwnerDashboard";
import { useAuth } from "@/context/AuthContext";
import { deleteProduct, getCategories, getMyOrders, getOwnerOverview, getProducts, saveCategory, saveProduct, saveShopSettings, updateOrderStatus, type Category, type Order, type OwnerOverview, type Product } from "@/lib/api";
import { getShopSettings, type ShopSettings } from "@/lib/shop-settings";

const fallbackShop: ShopSettings = {
  name: "Rangpur Fashion", tagline: "Quality products with cash on delivery.", logo: null,
  banner_headline: "Good finds, right to your door.", banner_text: "Discover everyday favorites from Rangpur Fashion.",
  phone: "01712-345678", address: "Station Road, Rangpur", delivery_charge: "0", announcement: "Cash on delivery all over Bangladesh",
  primary_color: "#087354", accent_color: "#F4AD45",
  widget_script_url: null,
};

export default function OwnerPageClient() {
  const { user, token, loading: authLoading } = useAuth();
  const [shop, setShop] = useState<ShopSettings>(fallbackShop);
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [overview, setOverview] = useState<OwnerOverview | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadData = useCallback(async () => {
    if (!token) return;
    setLoading(true);
    setError("");
    try {
      const [overview, productList, categoryList, orderList, shopData] = await Promise.all([
        getOwnerOverview(token), getProducts(undefined, token), getCategories(), getMyOrders(token), getShopSettings(),
      ]);
      setOverview(overview);
      setProducts(productList);
      setCategories(categoryList);
      setOrders(orderList);
      setShop(shopData);
    } catch (loadError) {
      setError(loadError instanceof Error ? loadError.message : "Could not load the owner workspace.");
    } finally {
      setLoading(false);
    }
  }, [token]);

  useEffect(() => {
    if (user?.is_staff && token) queueMicrotask(() => void loadData());
  }, [loadData, token, user?.is_staff]);

  if (authLoading) return <main className="content-shell page-content"><p className="loading-copy">Checking owner access...</p></main>;
  if (!user || !token) return <main className="content-shell page-content"><section className="empty-state-card"><p className="eyebrow">Owner access</p><h1>Sign in to manage your store</h1><p>Only the store owner can open this workspace.</p><Link className="button button-green" href="/login">Go to login</Link></section></main>;
  if (!user.is_staff) return <main className="content-shell page-content"><section className="empty-state-card"><p className="eyebrow">Owner access</p><h1>This workspace is for the store owner</h1><p>Your customer account does not have access to store management.</p><Link className="button button-green" href="/">Back to the store</Link></section></main>;
  if (loading || !overview) return <main className="content-shell page-content"><p className="loading-copy">Loading owner workspace...</p></main>;
  if (error) return <main className="content-shell page-content"><section className="empty-state-card"><p className="eyebrow">Could not load dashboard</p><h1>Owner data is unavailable</h1><p>{error}</p><button className="button button-green" onClick={() => void loadData()}>Try again</button></section></main>;

  async function handleProduct(data: FormData, id?: number) {
    if (!token) return;
    if (!data.has("is_active")) data.set("is_active", "false");
    if (data.get("old_price") === "") data.delete("old_price");
    await saveProduct(data, token, id);
    await loadData();
  }

  async function handleProductDelete(id: number) {
    if (!token) return;
    await deleteProduct(id, token);
    await loadData();
  }

  async function handleCategory(data: FormData, id?: number) {
    if (!token) return;
    await saveCategory({ name: String(data.get("name") ?? ""), parent: data.get("parent") ? Number(data.get("parent")) : null }, token, id);
    await loadData();
  }

  async function handleOrderStatus(id: number, status: string) {
    if (!token) return;
    await updateOrderStatus(id, status, token);
    await loadData();
  }

  async function handleShop(data: FormData) {
    if (!token) return;
    await saveShopSettings(data, token);
    await loadData();
  }

  return <OwnerDashboard shop={shop} products={products} categories={categories} orders={orders} overview={overview} onProductSave={handleProduct} onProductDelete={handleProductDelete} onCategorySave={handleCategory} onOrderStatus={handleOrderStatus} onShopSave={handleShop} />;
}
