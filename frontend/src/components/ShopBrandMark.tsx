"use client";

import Image from "next/image";
import { useState } from "react";
import { useShopSettings } from "@/context/ShopSettingsContext";

export default function ShopBrandMark() {
  const shop = useShopSettings();
  const [failedLogo, setFailedLogo] = useState<string | null>(null);
  const initial = shop.name.trim().charAt(0).toUpperCase() || "R";

  return shop.logo && failedLogo !== shop.logo ? (
    <span className="brand-mark" aria-hidden="true">
      <Image src={shop.logo} alt="" width={36} height={36} unoptimized className="shop-logo" onError={() => setFailedLogo(shop.logo)} />
    </span>
  ) : <span aria-hidden="true" className="brand-mark">{initial}</span>;
}
