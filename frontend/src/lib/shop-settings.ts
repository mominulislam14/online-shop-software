import { API_BASE_URL } from "@/lib/api";
import { shopConfig } from "@/lib/shop-config";

export type ShopSettings = {
  name: string;
  tagline: string;
  logo: string | null;
  banner_headline: string;
  banner_text: string;
  phone: string;
  address: string;
  delivery_charge: string | null;
  announcement: string;
  primary_color: string;
  accent_color: string;
  widget_script_url: string | null;
};

export const fallbackShopSettings: ShopSettings = {
  name: shopConfig.name,
  tagline: shopConfig.tagline,
  logo: null,
  banner_headline: "Good finds, right to your door.",
  banner_text: "Discover everyday favorites from Rangpur Fashion.",
  phone: "01712-345678",
  address: "Station Road, Rangpur",
  delivery_charge: null,
  announcement: "Cash on delivery all over Bangladesh",
  primary_color: "#087354",
  accent_color: "#f4ad45",
  widget_script_url: null,
};

export async function getShopSettings(): Promise<ShopSettings> {
  const response = await fetch(`${API_BASE_URL}/shop-settings/`, { cache: "no-store" });
  if (!response.ok) throw new Error("Failed to load shop settings.");
  return response.json();
}
