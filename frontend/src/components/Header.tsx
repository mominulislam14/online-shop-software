"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";

import { useAuth } from "@/context/AuthContext";
import { useCart } from "@/context/CartContext";
import type { Category } from "@/lib/api";
import { useShopSettings } from "@/context/ShopSettingsContext";
import ShopBrandMark from "@/components/ShopBrandMark";

export default function Header({ categories }: { categories: Category[] }) {
  const shopConfig = useShopSettings();
  const { user, logout } = useAuth();
  const { totalItems } = useCart();
  const [menuOpen, setMenuOpen] = useState(false);
  const [categoryMenuOpen, setCategoryMenuOpen] = useState(false);
  const [clientReady, setClientReady] = useState(false);
  const desktopSearchInput = useRef<HTMLInputElement>(null);
  const mobileSearchInput = useRef<HTMLInputElement>(null);
  const parentCategories = categories.filter((category) => category.parent === null);

  useEffect(() => {
    queueMicrotask(() => setClientReady(true));
  }, []);

  const visibleUser = clientReady ? user : null;
  const visibleTotalItems = clientReady ? totalItems : 0;

  function focusSearch() {
    const input = window.matchMedia("(max-width: 760px)").matches
      ? mobileSearchInput.current
      : desktopSearchInput.current;
    input?.focus();
    input?.scrollIntoView({ behavior: "smooth", block: "center" });
  }

  return (
    <>
      <div className="announcement-bar">
        <span aria-hidden="true">✦</span> {shopConfig.announcement}
        <span aria-hidden="true">✦</span>
      </div>

      <header className="site-header">
        <div className="header-main content-shell">
          <button
            aria-controls="mobile-menu"
            aria-expanded={menuOpen}
            aria-label={menuOpen ? "Close menu" : "Open menu"}
            className="menu-toggle"
            onClick={() => setMenuOpen((open) => !open)}
            type="button"
          >
            <span />
            <span />
            <span />
          </button>

          <Link aria-label={shopConfig.name} className="brand-lockup" href="/">
            <ShopBrandMark />
            <span className="brand-name">{shopConfig.name}</span>
          </Link>

          <form action="/" className="header-search" role="search">
            <label className="sr-only" htmlFor="storefront-search">
              Search products
            </label>
            <span aria-hidden="true" className="search-icon">
              ⌕
            </span>
            <input
              id="storefront-search"
              name="search"
              placeholder="Search products, categories..."
              ref={desktopSearchInput}
              type="search"
            />
            <button className="search-submit" type="submit">
              Search
            </button>
          </form>

          <nav aria-label="Main navigation" className="desktop-actions">
            <Link className="header-action home-action" href="/">
              Home
            </Link>
            <div className={`desktop-category-menu${categoryMenuOpen ? " is-open" : ""}`}>
              <div className="desktop-category-trigger">
                <span>Categories</span>
                <button
                  aria-controls="desktop-category-dropdown"
                  aria-expanded={categoryMenuOpen}
                  aria-label={categoryMenuOpen ? "Close categories menu" : "Open categories menu"}
                  className="desktop-category-toggle"
                  onClick={() => setCategoryMenuOpen((open) => !open)}
                  type="button"
                >
                  <svg aria-hidden="true" className="desktop-category-chevron" viewBox="0 0 16 10" fill="none" focusable="false">
                    <path d="M1.5 1.5 8 8l6.5-6.5" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" />
                  </svg>
                </button>
              </div>
              <div className="category-dropdown" id="desktop-category-dropdown">
                {parentCategories.map((parent) => {
                  const children = categories.filter((category) => category.parent === parent.id);
                  return (
                    <section className="category-dropdown-group" key={parent.id}>
                      <Link className="category-dropdown-parent" href={`/categories/${parent.id}`} onClick={() => setCategoryMenuOpen(false)}>
                        {parent.name}<span aria-hidden="true">→</span>
                      </Link>
                      {children.map((child) => (
                        <Link href={`/categories/${child.id}`} key={child.id} onClick={() => setCategoryMenuOpen(false)}>{child.name}</Link>
                      ))}
                    </section>
                  );
                })}
              </div>
            </div>
            {visibleUser?.is_staff ? (
              <Link className="owner-dashboard-link" href="/owner">
                Owner dashboard
              </Link>
            ) : null}
            <Link className="header-action cart-action" href="/cart">
              <span aria-hidden="true" className="action-icon">
                ♧
              </span>
              <span>Cart</span>
              <span aria-label={`${visibleTotalItems} items`} className="cart-count">
                {visibleTotalItems}
              </span>
            </Link>
            {visibleUser ? (
              <div className="account-actions">
                <Link className="account-name" href="/orders">
                  {visibleUser.username}
                </Link>
                <button className="account-logout" onClick={logout} type="button">
                  Logout
                </button>
              </div>
            ) : (
              <Link className="login-button" href="/login">
                Login
              </Link>
            )}
          </nav>
        </div>

        <div className="mobile-search-wrap">
          <form action="/" className="mobile-search" role="search">
            <label className="sr-only" htmlFor="mobile-storefront-search">
              Search products
            </label>
            <span aria-hidden="true" className="search-icon">
              ⌕
            </span>
            <input
              id="mobile-storefront-search"
              name="search"
              placeholder="Search shirts, phones, and more"
              ref={mobileSearchInput}
              type="search"
            />
            <button aria-label="Search products" type="submit">
              →
            </button>
          </form>
        </div>

        <nav
          aria-label="Mobile menu"
          className={`mobile-menu${menuOpen ? " is-open" : ""}`}
          id="mobile-menu"
          inert={!menuOpen}
        >
          <Link href="/" onClick={() => setMenuOpen(false)}>
            Home
          </Link>
          <Link href="/cart" onClick={() => setMenuOpen(false)}>
            Cart ({visibleTotalItems})
          </Link>
          <Link href="/orders" onClick={() => setMenuOpen(false)}>
            My Orders
          </Link>
          {visibleUser?.is_staff ? (
            <Link href="/owner" onClick={() => setMenuOpen(false)}>
              Owner dashboard
            </Link>
          ) : null}
          <div className="mobile-category-list">
            <span className="mobile-category-title">Categories</span>
            {parentCategories.map((parent) => {
              const children = categories.filter((category) => category.parent === parent.id);
              return (
                <details className="mobile-category-group" key={parent.id}>
                  <summary>{parent.name}</summary>
                  <div>
                    <Link href={`/categories/${parent.id}`} onClick={() => setMenuOpen(false)}>
                      All {parent.name}
                    </Link>
                    {children.map((child) => (
                      <Link href={`/categories/${child.id}`} key={child.id} onClick={() => setMenuOpen(false)}>
                        {child.name}
                      </Link>
                    ))}
                  </div>
                </details>
              );
            })}
          </div>
          {visibleUser ? (
            <button
              onClick={() => {
                logout();
                setMenuOpen(false);
              }}
              type="button"
            >
              Logout
            </button>
          ) : (
            <Link href="/login" onClick={() => setMenuOpen(false)}>
              Login
            </Link>
          )}
        </nav>
      </header>

      <nav aria-label="Quick navigation" className="bottom-navigation">
        <Link href="/">
          <span aria-hidden="true">⌂</span>
          <span>Home</span>
        </Link>
        <button onClick={focusSearch} type="button">
          <span aria-hidden="true">⌕</span>
          <span>Search</span>
        </button>
        <Link href="/cart">
          <span className="bottom-icon-wrap">
            <span aria-hidden="true">♧</span>
            {visibleTotalItems > 0 ? <span className="bottom-count">{visibleTotalItems}</span> : null}
          </span>
          <span>Cart</span>
        </Link>
        <Link href="/orders">
          <span aria-hidden="true">▤</span>
          <span>Orders</span>
        </Link>
          <Link href={visibleUser ? "/orders" : "/login"}>
          <span aria-hidden="true">♙</span>
          <span>{visibleUser ? visibleUser.username : "Login"}</span>
        </Link>
      </nav>
    </>
  );
}
