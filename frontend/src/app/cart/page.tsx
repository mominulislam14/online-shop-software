"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

import { useCart } from "@/context/CartContext";
import { shopConfig } from "@/lib/shop-config";

export default function CartPage() {
  const { items, totalAmount, updateQuantity, removeItem } = useCart();
  const [clientReady, setClientReady] = useState(false);

  useEffect(() => {
    queueMicrotask(() => setClientReady(true));
  }, []);

  if (!clientReady) {
    return <main className="content-shell shop-page cart-page"><p className="loading-copy">Preparing your cart...</p></main>;
  }

  if (items.length === 0) {
    return (
      <main className="content-shell shop-page cart-page">
        <div className="empty-state-card">
          <span aria-hidden="true" className="empty-state-icon">♧</span>
          <p className="eyebrow">Your next favorite is waiting</p>
          <h1>Your cart is empty</h1>
          <p>Take a look around and find something you will love.</p>
          <Link className="button button-amber" href="/">Continue shopping <span aria-hidden="true">→</span></Link>
        </div>
      </main>
    );
  }

  return (
    <main className="content-shell shop-page cart-page">
      <header className="shop-page-heading">
        <div>
          <p className="eyebrow">Almost yours</p>
          <h1>Your cart</h1>
          <p>Review your picks before checkout.</p>
        </div>
        <span className="cart-item-count">{items.reduce((sum, item) => sum + item.quantity, 0)} items</span>
      </header>

      <div className="cart-layout">
        <section aria-label="Cart items" className="cart-lines">
          {items.map((item) => (
            <article className="cart-line" key={item.product.id}>
              <Link className="cart-line-image" href={`/products/${item.product.id}`}>
                {item.product.image ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={item.product.image} alt={item.product.name} />
                ) : <span aria-hidden="true">✳</span>}
              </Link>
              <div className="cart-line-details">
                <p className="product-category">{item.product.category_name}</p>
                <Link className="cart-line-name" href={`/products/${item.product.id}`}>{item.product.name}</Link>
                <span className="cart-line-unit">{shopConfig.currency} {item.product.price} each</span>
              </div>
              <div className="cart-line-quantity" aria-label={`Quantity for ${item.product.name}`}>
                <button aria-label={`Decrease ${item.product.name} quantity`} disabled={item.quantity <= 1} onClick={() => updateQuantity(item.product.id, item.quantity - 1)} type="button">−</button>
                <span>{item.quantity}</span>
                <button aria-label={`Increase ${item.product.name} quantity`} disabled={item.quantity >= item.product.stock} onClick={() => updateQuantity(item.product.id, item.quantity + 1)} type="button">+</button>
              </div>
              <strong className="cart-line-total">{shopConfig.currency} {(Number(item.product.price) * item.quantity).toFixed(2)}</strong>
              <button aria-label={`Remove ${item.product.name} from cart`} className="cart-remove" onClick={() => removeItem(item.product.id)} type="button">Remove</button>
            </article>
          ))}
        </section>

        <aside aria-label="Order summary" className="cart-summary">
          <p className="eyebrow">Order summary</p>
          <div className="summary-row"><span>Subtotal</span><span>{shopConfig.currency} {totalAmount.toFixed(2)}</span></div>
          <div className="summary-row"><span>Delivery</span><span>Confirmed at checkout</span></div>
          <div className="summary-row summary-total"><span>Total</span><strong>{shopConfig.currency} {totalAmount.toFixed(2)}</strong></div>
          <p className="summary-note"><span aria-hidden="true">◉</span> Pay cash when your order arrives.</p>
          <Link className="button button-green checkout-button" href="/checkout">Continue to checkout <span aria-hidden="true">→</span></Link>
          <Link className="continue-shopping" href="/">Continue shopping</Link>
        </aside>
      </div>
    </main>
  );
}
