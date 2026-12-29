"use client";

import { useState } from "react";

import { useCart } from "@/context/CartContext";
import type { Product } from "@/lib/api";

export default function AddToCartButton({ product }: { product: Product }) {
  const { addItem } = useCart();
  const [added, setAdded] = useState(false);

  if (product.stock <= 0) {
    return (
      <button
        type="button"
        disabled
        className="add-to-cart-button is-disabled"
      >
        Out of stock
      </button>
    );
  }

  return (
    <button
      type="button"
      onClick={() => {
        addItem(product);
        setAdded(true);
        window.setTimeout(() => setAdded(false), 1200);
      }}
      className="add-to-cart-button"
    >
      {added ? "Added" : "Add to cart"}
    </button>
  );
}
