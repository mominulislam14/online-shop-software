"use client";

import Image from "next/image";
import { useState, type FormEvent, type ReactNode } from "react";
import Link from "next/link";
import type { Category, Order, OwnerOverview, Product } from "@/lib/api";
import type { ShopSettings } from "@/lib/shop-settings";
import styles from "./OwnerDashboard.module.css";

type Section = "Overview" | "Products" | "Categories" | "Orders" | "Shop settings";
type ProductChange = (data: FormData, id?: number) => Promise<void>;
type ProductDelete = (id: number) => Promise<void>;
type DashboardProps = {
  shop: ShopSettings;
  products: Product[];
  categories: Category[];
  orders: Order[];
  overview: OwnerOverview;
  onProductSave: ProductChange;
  onProductDelete: ProductDelete;
  onCategorySave: (data: FormData, id?: number) => Promise<void>;
  onOrderStatus: (id: number, status: string) => Promise<void>;
  onShopSave: (data: FormData) => Promise<void>;
};

const sections: Section[] = ["Overview", "Products", "Categories", "Orders", "Shop settings"];
const symbols = ["▦", "◇", "▤", "▣", "⚙"];
const statuses = ["new", "shipped", "delivered", "cancelled"];
const money = (amount: number | string) => `Tk ${Number(amount).toLocaleString("en-BD", { maximumFractionDigits: 2 })}`;

function Panel({ title, subtitle, children }: { title: string; subtitle?: string; children: ReactNode }) {
  return <section className={styles.panel}><div className={styles.panelHeading}><div><h2>{title}</h2>{subtitle && <p>{subtitle}</p>}</div></div>{children}</section>;
}

function Status({ value }: { value: string }) {
  return <span className={`${styles.status} ${styles[value] ?? ""}`}>{value}</span>;
}

function ColorField({ label, name, value }: { label: string; name: string; value: string }) {
  const [color, setColor] = useState(value || "#000000");

  return (
    <label>
      <span>{label}</span>
      <span className={styles.colorControl}>
        <input aria-label={label} name={name} type="color" value={color} onChange={(event) => setColor(event.target.value)} />
        <span aria-hidden="true" className={styles.colorSwatch} style={{ backgroundColor: color }} />
        <code className={styles.colorValue}>{color.toUpperCase()}</code>
      </span>
    </label>
  );
}

function OwnerBrandMark({ name, logo }: { name: string; logo: string | null }) {
  const [failedLogo, setFailedLogo] = useState<string | null>(null);
  const initial = name.trim().charAt(0).toUpperCase() || "R";

  return (
    <span aria-hidden="true" className={styles.brandMark}>
      {logo && failedLogo !== logo ? <Image src={logo} alt="" width={42} height={42} unoptimized onError={() => setFailedLogo(logo)} /> : initial}
    </span>
  );
}

export default function OwnerDashboard({ shop, products, categories, orders, overview, onProductSave, onProductDelete, onCategorySave, onOrderStatus, onShopSave }: DashboardProps) {
  const [section, setSection] = useState<Section>("Overview");
  const [menu, setMenu] = useState(false);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("all");
  const [editingProduct, setEditingProduct] = useState<Product | "new" | null>(null);
  const [editingCategory, setEditingCategory] = useState<Category | "new" | null>(null);
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [notice, setNotice] = useState("");
  const [busy, setBusy] = useState(false);
  const lowStock = overview.low_stock_products;
  const visibleProducts = products.filter((product) => product.name.toLowerCase().includes(search.toLowerCase()));
  const visibleOrders = orders.filter((order) => filter === "all" || order.status === filter);

  function navigate(next: Section) {
    setSection(next);
    setMenu(false);
    setNotice("");
    setSearch("");
    setSelectedOrder(null);
    setEditingProduct(null);
    setEditingCategory(null);
  }

  async function save(event: FormEvent<HTMLFormElement>, action: (data: FormData) => Promise<void>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    setBusy(true);
    setNotice("");
    try {
      await action(data);
      setNotice("Changes saved.");
      setEditingProduct(null);
      setEditingCategory(null);
    } catch {
      setNotice("Could not save changes. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  async function removeProduct(product: Product) {
    if (!window.confirm(`Delete "${product.name}"? This action cannot be undone.`)) return;
    setBusy(true);
    setNotice("");
    try {
      await onProductDelete(product.id);
      setNotice("Product deleted.");
    } catch (deleteError) {
      setNotice(deleteError instanceof Error ? deleteError.message : "Could not delete this product.");
    } finally {
      setBusy(false);
    }
  }

  function orderList(list: Order[]) {
    return list.length ? <div className={styles.rows}>{list.map((order) => (
      <button className={styles.orderRow} key={order.id} onClick={() => { setSection("Orders"); setSelectedOrder(order); }}>
        <strong>#{order.id}</strong><span>{order.customer_name}</span><span>{new Date(order.created_at).toLocaleDateString("en-GB")}</span><strong>{money(order.total_amount)}</strong><Status value={order.status} />
      </button>
    ))}</div> : <p className={styles.empty}>No orders to show.</p>;
  }

  return <div className={styles.dashboard}>
    <aside className={`${styles.sidebar} ${menu ? styles.open : ""}`}>
      <div className={styles.brand}><OwnerBrandMark name={shop.name} logo={shop.logo} /><div><strong>{shop.name}</strong><small>Owner workspace</small></div></div>
      <p className={styles.navLabel}>Workspace</p>
      <nav aria-label="Owner navigation">{sections.map((item, index) => (
        <button key={item} className={section === item ? styles.active : ""} onClick={() => navigate(item)} aria-current={section === item ? "page" : undefined}>
          <span aria-hidden="true">{symbols[index]}</span>{item}
        </button>
      ))}</nav>
      <Link className={styles.storeLink} href="/">← View storefront</Link>
    </aside>
    <main className={styles.main}>
      <header className={styles.topbar}>
        <button className={styles.menuButton} aria-expanded={menu} onClick={() => setMenu(!menu)}>☰ Menu</button>
        <div><p className={styles.kicker}>Owner workspace</p><h1>{section}</h1></div>
      </header>
      {notice && <p role="status" className={styles.notice}>{notice}</p>}
      {section === "Overview" && <>
        <div className={styles.metrics}>
          {[
            ["Today's orders", String(overview.today_order_count)],
            ["Today's sales", money(overview.today_sales)],
            ["Total products", String(overview.product_count)],
            ["Low stock", String(lowStock.length)],
          ].map(([label, value]) => (
            <div className={styles.metric} key={label}><span>{label}</span><strong>{value}</strong></div>
          ))}
        </div>
        <div className={styles.overviewGrid}>
          <Panel title="Recent orders" subtitle="Latest activity from your store">{orderList(overview.recent_orders)}</Panel>
          <Panel title="Low stock" subtitle="Products with 5 or fewer units">{lowStock.length ? lowStock.map((product) => <div className={styles.listRow} key={product.id}><strong>{product.name}</strong><span>{product.stock} left</span></div>) : <p className={styles.empty}>No low stock products.</p>}</Panel>
        </div>
      </>}
      {section === "Products" && <Panel title="Inventory" subtitle="Manage products and availability">
        <div className={styles.toolbar}><input aria-label="Search products" placeholder="Search products" value={search} onChange={(event) => setSearch(event.target.value)} /><button className={styles.primary} onClick={() => setEditingProduct("new")}>+ Add product</button></div>
        {editingProduct && <form className={styles.form} onSubmit={(event) => save(event, (data) => onProductSave(data, editingProduct === "new" ? undefined : editingProduct.id))}>
          <label>Name<input name="name" required defaultValue={editingProduct === "new" ? "" : editingProduct.name} /></label>
          <label>Category<select name="category" required defaultValue={editingProduct === "new" ? "" : editingProduct.category}><option value="">Choose category</option>{categories.map((category) => <option key={category.id} value={category.id}>{category.parent_name ? `${category.parent_name} / ` : ""}{category.name}</option>)}</select></label>
          <label>Price<input name="price" type="number" min="0" step="0.01" required defaultValue={editingProduct === "new" ? "" : editingProduct.price} /></label>
          <label>Old price<input name="old_price" type="number" min="0" step="0.01" defaultValue={editingProduct === "new" ? "" : editingProduct.old_price ?? ""} /></label>
          <label>Stock<input name="stock" type="number" min="0" required defaultValue={editingProduct === "new" ? 0 : editingProduct.stock} /></label>
          <label>Image<input name="image" type="file" accept="image/*" /></label>
          <label className={styles.wide}>Description<textarea name="description" defaultValue={editingProduct === "new" ? "" : editingProduct.description} /></label>
          <label><span>Active</span><input name="is_active" type="checkbox" defaultChecked={editingProduct === "new" || editingProduct.is_active} /></label>
          <div className={styles.actions}><button disabled={busy} className={styles.primary}>Save product</button><button type="button" onClick={() => setEditingProduct(null)}>Cancel</button></div>
        </form>}
        {visibleProducts.length ? visibleProducts.map((product) => <div className={styles.listRow} key={product.id}>
          <div className={styles.productName}>{product.image ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={product.image} alt="" />
          ) : <span className={styles.placeholder}>◇</span>}<div><strong>{product.name}</strong><small>{product.category_name}</small></div></div>
          <span>{money(product.price)}</span><span>{product.stock} in stock</span><span>{product.is_active ? "Active" : "Inactive"}</span><span className={styles.productActions}><button onClick={() => setEditingProduct(product)}>Edit</button><button className={styles.danger} disabled={busy} onClick={() => void removeProduct(product)}>Delete</button></span>
        </div>) : <p className={styles.empty}>No products found.</p>}
      </Panel>}
      {section === "Categories" && <Panel title="Category structure" subtitle="Manage categories and subcategories">
        <div className={styles.toolbar}><button className={styles.primary} onClick={() => setEditingCategory("new")}>+ Add category</button></div>
        {editingCategory && <form className={styles.form} onSubmit={(event) => save(event, (data) => onCategorySave(data, editingCategory === "new" ? undefined : editingCategory.id))}>
          <label>Name<input name="name" required defaultValue={editingCategory === "new" ? "" : editingCategory.name} /></label>
          <label>Parent<select name="parent" defaultValue={editingCategory === "new" ? "" : editingCategory.parent ?? ""}><option value="">Main category</option>{categories.filter((category) => category.parent === null && (editingCategory === "new" || category.id !== editingCategory.id)).map((category) => <option key={category.id} value={category.id}>{category.name}</option>)}</select></label>
          <div className={styles.actions}><button disabled={busy} className={styles.primary}>Save category</button><button type="button" onClick={() => setEditingCategory(null)}>Cancel</button></div>
        </form>}
        {categories.filter((category) => category.parent === null).map((parent) => <div className={styles.categoryGroup} key={parent.id}>
          {[parent, ...categories.filter((category) => category.parent === parent.id)].map((category) => <div className={styles.listRow} key={category.id}><strong>{category.parent ? "↳ " : ""}{category.name}</strong><span>{category.parent ? "Subcategory" : "Main category"}</span><button onClick={() => setEditingCategory(category)}>Edit</button></div>)}
        </div>)}
      </Panel>}
      {section === "Orders" && <Panel title={selectedOrder ? `Order #${selectedOrder.id}` : "All orders"} subtitle="Review delivery details and order status">
        {selectedOrder ? <div className={styles.details}>
          <button onClick={() => setSelectedOrder(null)}>← All orders</button>
          <p><strong>{selectedOrder.customer_name}</strong></p><p>{selectedOrder.phone}</p><p>{selectedOrder.address}</p>
          {selectedOrder.items.map((item) => <div className={styles.listRow} key={item.id}><span>{item.product_name} × {item.quantity}</span><strong>{money(item.subtotal)}</strong></div>)}
          <p>Delivery {money(selectedOrder.delivery_charge ?? 0)}</p><p><strong>Total {money(selectedOrder.total_amount)}</strong></p>
          <form className={styles.toolbar} onSubmit={(event) => save(event, async (data) => { const status = String(data.get("status")); await onOrderStatus(selectedOrder.id, status); setSelectedOrder({ ...selectedOrder, status }); })}>
            <select name="status" defaultValue={selectedOrder.status}>{statuses.map((status) => <option key={status} value={status}>{status}</option>)}</select><button disabled={busy} className={styles.primary}>Update status</button>
          </form>
        </div> : <><div className={styles.toolbar}><label>Filter status <select value={filter} onChange={(event) => setFilter(event.target.value)}><option value="all">All statuses</option>{statuses.map((status) => <option key={status} value={status}>{status}</option>)}</select></label></div>{orderList(visibleOrders)}</>}
      </Panel>}
      {section === "Shop settings" && <Panel title="Store identity" subtitle="Update the information shown in your storefront">
        <form className={styles.form} onSubmit={(event) => save(event, onShopSave)}>
          {([["name", "Shop name"], ["tagline", "Tagline"], ["banner_headline", "Banner headline"], ["banner_text", "Banner text"], ["phone", "Phone"], ["address", "Address"], ["announcement", "Announcement"]] as const).map(([key, label]) => <label key={key}>{label}<input name={key} defaultValue={shop[key]} /></label>)}
          <label>Logo<input name="logo" type="file" accept="image/*" /></label>
          <label>Delivery charge<input name="delivery_charge" type="number" min="0" step="0.01" defaultValue={shop.delivery_charge ?? "0"} /></label>
          <ColorField key={`primary-${shop.primary_color}`} label="Primary color" name="primary_color" value={shop.primary_color} />
          <ColorField key={`accent-${shop.accent_color}`} label="Accent color" name="accent_color" value={shop.accent_color} />
          <label className={styles.wide}>External widget script URL<input name="widget_script_url" type="url" placeholder="Leave empty to keep the widget disabled" defaultValue={shop.widget_script_url ?? ""} /></label>
          <div className={styles.actions}><button disabled={busy} className={styles.primary}>Save settings</button></div>
        </form>
      </Panel>}
    </main>
  </div>;
}
