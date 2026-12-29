"use client";

import { useState } from "react";

import { useCart } from "@/context/CartContext";
import type { Product } from "@/lib/api";
import { shopConfig } from "@/lib/shop-config";
import { useShopSettings } from "@/context/ShopSettingsContext";

export default function ProductPurchasePanel({ product }: { product: Product }) {
  const shop = useShopSettings();
  const { addItem } = useCart();
  const [quantity, setQuantity] = useState(1);
  const [added, setAdded] = useState(false);
  const discount = product.old_price && Number(product.old_price) > 0
    ? Math.max(0, Math.round((1 - Number(product.price) / Number(product.old_price)) * 100))
    : 0;

  return (
    <div className="product-purchase-panel">
      <div className="product-detail-price-line">
        <strong>{shopConfig.currency} {product.price}</strong>
        {product.old_price ? <del>{shopConfig.currency} {product.old_price}</del> : null}
        {discount > 0 ? <span className="product-detail-discount">Save {discount}%</span> : null}
      </div>
      <p className={`product-detail-stock${product.stock > 0 && product.stock < 9 ? " is-low" : ""}`}>
        <span aria-hidden="true" />
        {product.stock > 0 ? (product.stock < 9 ? `Only ${product.stock} left in stock` : "In stock and ready to ship") : "Currently out of stock"}
      </p>
      {product.description ? <p className="product-detail-description">{product.description}</p> : <p className="product-detail-description">A thoughtful pick for everyday life, selected by {shop.name}.</p>}

      <div className="product-detail-buy-row">
        <label className="quantity-control">
          <span>Quantity</span>
          <span className="quantity-stepper">
            <button aria-label="Decrease quantity" disabled={product.stock <= 0 || quantity <= 1} onClick={() => setQuantity((current) => Math.max(1, current - 1))} type="button">−</button>
            <input aria-label="Quantity" disabled={product.stock <= 0} max={Math.max(product.stock, 1)} min="1" onChange={(event) => setQuantity(Math.min(Math.max(1, Number(event.target.value) || 1), product.stock || 1))} type="number" value={quantity} />
            <button aria-label="Increase quantity" disabled={product.stock <= 0 || quantity >= product.stock} onClick={() => setQuantity((current) => Math.min(product.stock, current + 1))} type="button">+</button>
          </span>
        </label>
        <button
          className="button button-green product-detail-add"
          disabled={product.stock <= 0}
          onClick={() => {
            addItem(product, quantity);
            setAdded(true);
            window.setTimeout(() => setAdded(false), 1300);
          }}
          type="button"
        >
          <span aria-hidden="true">♧</span> {product.stock <= 0 ? "Out of stock" : added ? "Added to cart" : "Add to cart"}
        </button>
      </div>
      <div className="product-detail-promises">
        <span><i aria-hidden="true">৳</i><span><strong>Cash on delivery</strong><small>Pay when it arrives</small></span></span>
        <span><i aria-hidden="true">↗</i><span><strong>Delivery across Bangladesh</strong><small>Carefully packed for you</small></span></span>
      </div>
    </div>
  );
}
