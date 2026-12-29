"use client";

import type { ReactNode } from "react";

import { AuthProvider } from "@/context/AuthContext";
import { CartProvider } from "@/context/CartContext";
import { ShopSettingsProvider } from "@/context/ShopSettingsContext";

export default function Providers({ children }: { children: ReactNode }) {
  return (
    <AuthProvider>
      <CartProvider><ShopSettingsProvider>{children}</ShopSettingsProvider></CartProvider>
    </AuthProvider>
  );
}
