"use client";

import Link from "next/link";

import { useShopSettings } from "@/context/ShopSettingsContext";
import ShopBrandMark from "@/components/ShopBrandMark";

export default function Footer() {
  const shopConfig = useShopSettings();
  return (
    <footer className="site-footer">
      <div className="content-shell footer-main">
        <div className="footer-brand">
          <Link aria-label={shopConfig.name} className="brand-lockup" href="/">
            <ShopBrandMark />
            <span className="brand-name">{shopConfig.name}</span>
          </Link>
          <p>{shopConfig.tagline}</p>
        </div>
        <div className="footer-links">
          <h2>Explore</h2>
          <Link href="/">Home</Link>
          <Link href="/#categories">Categories</Link>
          <Link href="/cart">Your cart</Link>
        </div>
        <div className="footer-contact">
          <h2>Need a hand?</h2>
          <p>Contact the store team for help with products, delivery, or an order.</p>
          {shopConfig.phone ? <p>{shopConfig.phone}</p> : null}
          {shopConfig.address ? <p>{shopConfig.address}</p> : null}
          <Link className="footer-contact-link" href="/orders">Order support <span aria-hidden="true">↗</span></Link>
        </div>
      </div>
      <div className="content-shell footer-bottom">
        <span>© {shopConfig.name}</span>
        <span>Thoughtful finds, delivered with care.</span>
      </div>
    </footer>
  );
}
