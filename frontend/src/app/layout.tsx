import type { Metadata } from "next";
import type { ReactNode } from "react";
import { Suspense } from "react";

import Header from "@/components/Header";
import HeaderWithCategories from "@/components/HeaderWithCategories";
import Footer from "@/components/Footer";
import Providers from "@/components/Providers";
import RouteChrome from "@/components/RouteChrome";
import StorefrontWidgetSlot from "@/components/StorefrontWidgetSlot";
import { shopConfig } from "@/lib/shop-config";

import "./globals.css";

export const metadata: Metadata = {
  title: shopConfig.name,
  description: shopConfig.tagline,
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" data-scroll-behavior="smooth">
      <body>
        <Providers>
          <Suspense fallback={children}>
            <RouteChrome
              header={<Suspense fallback={<Header categories={[]} />}><HeaderWithCategories /></Suspense>}
              footer={<Footer />}
              widget={<StorefrontWidgetSlot />}
            >
              {children}
            </RouteChrome>
          </Suspense>
        </Providers>
      </body>
    </html>
  );
}
