"use client";

import Link from "next/link";
import { useEffect, useState, type FormEvent } from "react";

import { useAuth } from "@/context/AuthContext";
import { useCart } from "@/context/CartContext";
import { createOrder, type Order } from "@/lib/api";
import { shopConfig } from "@/lib/shop-config";
import { useShopSettings } from "@/context/ShopSettingsContext";

export default function CheckoutPage() {
  const { items, totalAmount, clearCart } = useCart();
  const { token } = useAuth();
  const shop = useShopSettings();
  const deliveryCharge = shop.delivery_charge === null ? null : Number(shop.delivery_charge);
  const [customerName, setCustomerName] = useState("");
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [placedOrder, setPlacedOrder] = useState<Order | null>(null);
  const [clientReady, setClientReady] = useState(false);

  useEffect(() => {
    queueMicrotask(() => setClientReady(true));
  }, []);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setSubmitting(true);

    try {
      const order = await createOrder(
        {
          customer_name: customerName,
          phone,
          address,
          items: items.map((item) => ({ product: item.product.id, quantity: item.quantity })),
        },
        token,
      );
      setPlacedOrder(order);
      clearCart();
    } catch (submitError) {
      setError(submitError instanceof Error ? submitError.message : "Failed to place order.");
    } finally {
      setSubmitting(false);
    }
  }

  if (!clientReady) {
    return <main className="content-shell shop-page checkout-page"><p className="loading-copy">Preparing checkout...</p></main>;
  }

  if (placedOrder) {
    return (
      <main className="content-shell shop-page checkout-page">
        <section aria-labelledby="order-success-title" className="order-success-card">
          <span aria-hidden="true" className="success-check">✓</span>
          <p className="eyebrow">We have your order</p>
          <h1 id="order-success-title">Thank you, {placedOrder.customer_name}!</h1>
          <p className="success-copy">Your order is confirmed. We will prepare it for delivery.</p>
          <div className="success-order-details">
            <span>Order number <strong>#{placedOrder.id}</strong></span>
            <span>Total to pay <strong>{shopConfig.currency} {placedOrder.total_amount}</strong></span>
            <span>Payment <strong>Cash on delivery</strong></span>
          </div>
          <Link className="button button-green" href="/">Back to the store <span aria-hidden="true">→</span></Link>
        </section>
      </main>
    );
  }

  if (items.length === 0) {
    return (
      <main className="content-shell shop-page checkout-page">
        <div className="empty-state-card">
          <span aria-hidden="true" className="empty-state-icon">♧</span>
          <p className="eyebrow">Ready when you are</p>
          <h1>Your cart is empty</h1>
          <p>Add a product to continue to checkout.</p>
          <Link className="button button-amber" href="/">Explore the store <span aria-hidden="true">→</span></Link>
        </div>
      </main>
    );
  }

  return (
    <main className="content-shell shop-page checkout-page">
      <header className="shop-page-heading">
        <div>
          <p className="eyebrow">A few details and you are set</p>
          <h1>Checkout</h1>
          <p>We will deliver your order anywhere in Bangladesh.</p>
        </div>
        <span className="secure-note"><span aria-hidden="true">✓</span> Simple, secure checkout</span>
      </header>

      <form className="checkout-layout" onSubmit={handleSubmit}>
        <section aria-labelledby="delivery-details-title" className="checkout-form-card">
          <div className="checkout-section-heading">
            <span className="step-number">01</span>
            <div><p className="eyebrow">Where should we send it?</p><h2 id="delivery-details-title">Delivery details</h2></div>
          </div>
          <label className="form-field">
            <span>Full name</span>
            <input autoComplete="name" required value={customerName} onChange={(event) => setCustomerName(event.target.value)} />
          </label>
          <label className="form-field">
            <span>Phone number</span>
            <input autoComplete="tel" inputMode="tel" required value={phone} onChange={(event) => setPhone(event.target.value)} />
          </label>
          <label className="form-field">
            <span>Delivery address</span>
            <textarea autoComplete="street-address" required rows={4} value={address} onChange={(event) => setAddress(event.target.value)} />
          </label>
          <div className="payment-callout">
            <span aria-hidden="true" className="payment-icon">৳</span>
            <div><strong>Cash on delivery</strong><p>Pay when your order arrives at your door.</p></div>
            <span aria-label="Selected" className="payment-selected">✓</span>
          </div>
          {error ? <p aria-live="polite" className="form-error">{error}</p> : null}
        </section>

        <aside aria-labelledby="checkout-summary-title" className="checkout-summary-card">
          <p className="eyebrow">Your selection</p>
          <h2 id="checkout-summary-title">Order summary</h2>
          <div className="checkout-summary-items">
            {items.map((item) => (
              <div className="checkout-summary-item" key={item.product.id}>
                <span className="checkout-item-quantity">{item.quantity}</span>
                <span className="checkout-item-name">{item.product.name}</span>
                <strong>{shopConfig.currency} {(Number(item.product.price) * item.quantity).toFixed(2)}</strong>
              </div>
            ))}
          </div>
          <div className="summary-row"><span>Subtotal</span><span>{shopConfig.currency} {totalAmount.toFixed(2)}</span></div>
          <div className="summary-row"><span>Delivery</span><span>{deliveryCharge === null ? "Calculated when ordering" : `${shopConfig.currency} ${deliveryCharge.toFixed(2)}`}</span></div>
          <div className="summary-row summary-total"><span>Estimated total</span><strong>{shopConfig.currency} {(totalAmount + (deliveryCharge ?? 0)).toFixed(2)}</strong></div>
          <button className="button button-green checkout-button" disabled={submitting} type="submit">
            {submitting ? "Placing your order..." : "Place order"} <span aria-hidden="true">→</span>
          </button>
          <p className="checkout-reassurance">No payment is collected until delivery.</p>
        </aside>
      </form>
    </main>
  );
}
