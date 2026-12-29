"use client";

import { useShopSettings } from "@/context/ShopSettingsContext";

export default function ShopBannerCopy() {
  const shop = useShopSettings();
  const comma = shop.banner_headline.indexOf(",");
  return (
    <>
      <h1 id="hero-title">{comma < 0 ? shop.banner_headline : <>{shop.banner_headline.slice(0, comma + 1)}<br /><span>{shop.banner_headline.slice(comma + 1).trim()}</span></>}</h1>
      <p className="hero-description">{shop.tagline} {shop.banner_text}</p>
    </>
  );
}

export function ShopInitial() {
  const shop = useShopSettings();
  return shop.name.trim().charAt(0).toUpperCase();
}
