"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

import { useAuth } from "@/context/AuthContext";
import { getMyOrders, type Order } from "@/lib/api";
import { shopConfig } from "@/lib/shop-config";

type OrderLoad = {
  token: string;
  orders: Order[];
  error: string;
};

export default function OrdersPage() {
  const { user, token, loading } = useAuth();
  const [orderLoad, setOrderLoad] = useState<OrderLoad | null>(null);
  const [clientReady, setClientReady] = useState(false);

  useEffect(() => {
    queueMicrotask(() => setClientReady(true));
  }, []);

  useEffect(() => {
    if (!token) return;

    let active = true;
    getMyOrders(token)
      .then((orders) => {
        if (active) setOrderLoad({ token, orders, error: "" });
      })
      .catch(() => {
        if (active) setOrderLoad({ token, orders: [], error: "We could not load your orders. Please try again." });
      });

    return () => { active = false; };
  }, [token]);

  const currentLoad = token && orderLoad?.token === token ? orderLoad : null;
  const loadingOrders = Boolean(token) && currentLoad === null;

  if (!clientReady || loading) {
    return <main className="content-shell shop-page orders-page"><p className="loading-copy">Loading your account...</p></main>;
  }

  if (!user) {
    return (
      <main className="content-shell shop-page orders-page">
        <section className="orders-login-card">
          <span aria-hidden="true" className="orders-login-icon">▤</span>
          <p className="eyebrow">Your purchases, all together</p>
          <h1>My orders</h1>
          <p>Login to check your order status and see what is on its way.</p>
          <Link className="button button-green" href="/login">Login to your account <span aria-hidden="true">→</span></Link>
        </section>
      </main>
    );
  }

  return (
    <main className="content-shell shop-page orders-page">
      <header className="shop-page-heading">
        <div>
          <p className="eyebrow">A little update on every delivery</p>
          <h1>My orders</h1>
          <p>Hi {user.username}, here is what you have ordered.</p>
        </div>
        <span className="orders-customer-mark" aria-hidden="true">{user.username.charAt(0).toUpperCase()}</span>
      </header>

      {loadingOrders ? <p className="orders-feedback">Loading your orders...</p> : null}
      {currentLoad?.error ? <p aria-live="polite" className="form-error">{currentLoad.error}</p> : null}
      {!loadingOrders && !currentLoad?.error && currentLoad?.orders.length === 0 ? (
        <section className="empty-state-card orders-empty">
          <span aria-hidden="true" className="empty-state-icon">✳</span>
          <h2>No orders just yet</h2>
          <p>When you find something you love, your orders will show up here.</p>
          <Link className="button button-amber" href="/">Explore the store <span aria-hidden="true">→</span></Link>
        </section>
      ) : null}

      <div className="order-list">
        {currentLoad?.orders.map((order) => (
          <article className="order-card" key={order.id}>
            <header className="order-card-header">
              <div>
                <p className="eyebrow">Order number</p>
                <h2>#{order.id}</h2>
              </div>
              <span className={`order-status status-${order.status.toLowerCase()}`}>{order.status_display}</span>
            </header>
            <p className="order-date">Placed {new Date(order.created_at).toLocaleDateString(undefined, { year: "numeric", month: "long", day: "numeric" })}</p>
            <div className="order-items">
              {order.items.map((item) => (
                <div className="order-item" key={item.id}>
                  <span className="order-item-quantity">{item.quantity}</span>
                  <span>{item.product_name}</span>
                  <strong>{shopConfig.currency} {item.subtotal}</strong>
                </div>
              ))}
            </div>
            <footer className="order-card-total"><span>Total paid on delivery</span><strong>{shopConfig.currency} {order.total_amount}</strong></footer>
          </article>
        ))}
      </div>
    </main>
  );
}
