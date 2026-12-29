"use client";

import Script from "next/script";

import { useShopSettings } from "@/context/ShopSettingsContext";

export default function StorefrontWidgetSlot() {
  const { widget_script_url: scriptUrl } = useShopSettings();
  if (!scriptUrl) return null;

  return (
    <div className="storefront-widget-slot" data-widget-slot="external-chat">
      <Script src={scriptUrl} strategy="afterInteractive" />
    </div>
  );
}
