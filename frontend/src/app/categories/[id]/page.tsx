import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";

import ProductCard from "@/components/ProductCard";
import { getCategories, getProducts } from "@/lib/api";

type CategoryPageProps = {
  params: Promise<{ id: string }>;
  searchParams: Promise<{
    ordering?: string;
    in_stock?: string;
  }>;
};

function filterHref(
  categoryId: number,
  ordering: string | undefined,
  inStock: boolean,
  next: { ordering?: string; inStock?: boolean },
) {
  const query = new URLSearchParams();
  const nextOrdering = next.ordering ?? ordering;
  const nextInStock = next.inStock ?? inStock;
  if (nextOrdering) query.set("ordering", nextOrdering);
  if (nextInStock) query.set("in_stock", "1");
  const suffix = query.size ? `?${query.toString()}` : "";
  return `/categories/${categoryId}${suffix}`;
}

export default function CategoryPage({ params, searchParams }: CategoryPageProps) {
  return (
    <Suspense
      fallback={
        <main className="category-page content-shell">
          <p className="loading-copy">Loading the collection...</p>
        </main>
      }
    >
      <CategoryPageContent params={params} searchParams={searchParams} />
    </Suspense>
  );
}

async function CategoryPageContent({ params, searchParams }: CategoryPageProps) {
  const [{ id }, filters, categories] = await Promise.all([
    params,
    searchParams,
    getCategories(),
  ]);
  const category = categories.find((item) => item.id === Number(id));
  if (!category) notFound();

  const parent = category.parent
    ? categories.find((item) => item.id === category.parent) ?? null
    : category;
  const childCategories = parent
    ? categories.filter((item) => item.parent === parent.id)
    : [];
  const inStock = filters.in_stock === "1" || filters.in_stock === "true";
  const ordering = filters.ordering === "price" || filters.ordering === "-price"
    ? filters.ordering
    : undefined;
  const products = await getProducts({
    category: String(category.id),
    ordering,
    inStock,
  });

  return (
    <main className="category-page content-shell">
      <nav aria-label="Breadcrumb" className="breadcrumbs">
        <Link href="/">Home</Link>
        <span aria-hidden="true">/</span>
        {parent && category.parent ? (
          <>
            <Link href={`/categories/${parent.id}`}>{parent.name}</Link>
            <span aria-hidden="true">/</span>
          </>
        ) : null}
        <span aria-current="page">{category.name}</span>
      </nav>

      <header className="category-page-heading">
        <div>
          <p className="eyebrow">Explore the collection</p>
          <h1>{category.name}</h1>
          <p className="category-page-description">
            {category.parent
              ? `Discover ${category.name.toLowerCase()} picked by ${parent?.name ?? "our store"}.`
              : `Browse ${category.name.toLowerCase()} and find something for your everyday.`}
          </p>
        </div>
        <span className="category-result-count">
          {products.length} {products.length === 1 ? "item" : "items"}
        </span>
      </header>

      {childCategories.length > 0 ? (
        <section aria-label={`${parent?.name} subcategories`} className="category-subcategories">
          <Link
            aria-current={!category.parent ? "page" : undefined}
            className={`category-chip${!category.parent ? " is-active" : ""}`}
            href={`/categories/${parent?.id}`}
          >
            <span aria-hidden="true" className="category-chip-icon">✳</span>
            All {parent?.name}
          </Link>
          {childCategories.map((child, index) => (
            <Link
              aria-current={category.id === child.id ? "page" : undefined}
              className={`category-chip${category.id === child.id ? " is-active" : ""}`}
              href={`/categories/${child.id}`}
              key={child.id}
            >
              <span className={`category-chip-icon category-icon-${index % 4}`} aria-hidden="true">
                {index % 2 === 0 ? "✦" : "◈"}
              </span>
              {child.name}
            </Link>
          ))}
        </section>
      ) : null}

      <section aria-label="Product filters" className="category-filters">
        <span className="filter-label">Sort and filter</span>
        <div className="filter-actions">
          <Link
            aria-current={ordering === "price" ? "true" : undefined}
            className={`filter-chip${ordering === "price" ? " is-selected" : ""}`}
            href={filterHref(category.id, ordering, inStock, { ordering: "price" })}
          >
            Price: low to high
          </Link>
          <Link
            aria-current={ordering === "-price" ? "true" : undefined}
            className={`filter-chip${ordering === "-price" ? " is-selected" : ""}`}
            href={filterHref(category.id, ordering, inStock, { ordering: "-price" })}
          >
            Price: high to low
          </Link>
          <Link
            aria-current={inStock ? "true" : undefined}
            className={`filter-chip${inStock ? " is-selected" : ""}`}
            href={filterHref(category.id, ordering, inStock, { inStock: !inStock })}
          >
            <span aria-hidden="true">●</span> In stock only
          </Link>
          {ordering || inStock ? (
            <Link className="clear-filters" href={`/categories/${category.id}`}>
              Clear filters
            </Link>
          ) : null}
        </div>
      </section>

      {products.length > 0 ? (
        <section aria-label={`${category.name} products`} className="product-grid category-product-grid">
          {products.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </section>
      ) : (
        <div className="empty-products category-empty">
          <span aria-hidden="true">⌕</span>
          <h2>No products found</h2>
          <p>Try clearing a filter or browsing another category.</p>
          <Link className="button button-outline" href={`/categories/${category.id}`}>
            Clear filters
          </Link>
        </div>
      )}
    </main>
  );
}
