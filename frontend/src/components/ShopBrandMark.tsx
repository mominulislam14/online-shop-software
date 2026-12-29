"use client";

import Image from "next/image";
import { useShopSettings } from "@/context/ShopSettingsContext";

export default function ShopBrandMark() {
  const shop = useShopSettings();
  return shop.logo ? (
    <span className="brand-mark" aria-hidden="true">
      <Image src={shop.logo} alt="" width={36} height={36} unoptimized className="shop-logo" />
    </span>
  ) : <span aria-hidden="true" className="brand-mark">{shop.name.trim().charAt(0).toUpperCase()}</span>;
}
