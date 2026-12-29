"use client";

import { createContext, useContext, useEffect, useState, type CSSProperties, type ReactNode } from "react";
import { fallbackShopSettings, getShopSettings, type ShopSettings } from "@/lib/shop-settings";

const ShopSettingsContext = createContext<ShopSettings>(fallbackShopSettings);

export function ShopSettingsProvider({ children }: { children: ReactNode }) {
  const [settings, setSettings] = useState(fallbackShopSettings);
  useEffect(() => {
    let active = true;
    function refresh() {
      getShopSettings().then((value) => { if (active) setSettings(value); }).catch(() => {});
    }
    refresh();
    window.addEventListener("focus", refresh);
    return () => { active = false; window.removeEventListener("focus", refresh); };
  }, []);
  const colors = {
    "--green": settings.primary_color,
    "--green-dark": `color-mix(in srgb, ${settings.primary_color}, black 22%)`,
    "--green-deep": `color-mix(in srgb, ${settings.primary_color}, black 32%)`,
    "--amber": settings.accent_color,
  } as CSSProperties;
  return (
    <ShopSettingsContext.Provider value={settings}>
      <div style={{ ...colors, display: "contents" }}>{children}</div>
    </ShopSettingsContext.Provider>
  );
}

export function useShopSettings() {
  return useContext(ShopSettingsContext);
}
