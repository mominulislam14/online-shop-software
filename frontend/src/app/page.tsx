import Link from "next/link";
import { Suspense } from "react";

import ProductCard from "@/components/ProductCard";
import ShopBannerCopy, { ShopInitial } from "@/components/ShopBannerCopy";
import { getCategories, getProducts, type Category } from "@/lib/api";

type HomePageProps = {
  searchParams: Promise<{
    search?: string;
  }>;
};

type CategoryCollection = {
  category: Category;
  children: Category[];
  products: Awaited<ReturnType<typeof getProducts>>;
};

export default function HomePage({ searchParams }: HomePageProps) {
  return (
    <Suspense
      fallback={
        <main className="content-shell page-content">
          <p className="loading-copy">Loading the latest collection...</p>
        </main>
      }
    >
      <HomeContent searchParams={searchParams} />
    </Suspense>
  );
}

async function HomeContent({ searchParams }: HomePageProps) {
  const params = await searchParams;
  const categories = await getCategories();
  const parentCategories = categories.filter((category) => category.parent === null);
  const childrenByParent = new Map<number, Category[]>();
  for (const category of categories) {
    if (category.parent !== null) {
      const children = childrenByParent.get(category.parent) ?? [];
      children.push(category);
      childrenByParent.set(category.parent, children);
    }
  }

  const searchProducts = params.search
    ? await getProducts({ search: params.search })
    : [];
  const collections: CategoryCollection[] = params.search
    ? []
    : await Promise.all(
        parentCategories.map(async (category) => ({
          category,
          children: childrenByParent.get(category.id) ?? [],
          products: await getProducts({ category: String(category.id) }),
        })),
      );

  return (
    <main>
      <section aria-labelledby="hero-title" className="hero-section content-shell">
        <div className="hero-decoration hero-decoration-one" />
        <div className="hero-decoration hero-decoration-two" />
        <div className="hero-copy">
          <p className="eyebrow hero-eyebrow">
            <span aria-hidden="true">✦</span> Thoughtfully picked for you
          </p>
          <ShopBannerCopy />
          <div className="hero-actions">
            <Link className="button button-amber hero-button" href="#collections">
              Shop now <span aria-hidden="true">→</span>
            </Link>
            <Link className="hero-secondary-link" href="#collections">
              Explore categories <span aria-hidden="true">↘</span>
            </Link>
          </div>
          <div aria-label="Shopping benefits" className="hero-benefits">
            <span><i aria-hidden="true">✓</i> Pay when it arrives</span>
            <span><i aria-hidden="true">✓</i> Delivery across Bangladesh</span>
          </div>
        </div>
        <div aria-hidden="true" className="hero-art">
          <div className="hero-glow" />
          <div className="hero-orbit hero-orbit-one" />
          <div className="hero-orbit hero-orbit-two" />
          <div className="hero-bag">
            <span className="bag-handle" />
            <span className="bag-emblem"><ShopInitial /></span>
            <span className="bag-ribbon" />
          </div>
          <div className="hero-leaf hero-leaf-one" />
          <div className="hero-leaf hero-leaf-two" />
          <div className="hero-dot-grid" />
          <span className="hero-float-card hero-float-top">A little something good</span>
          <span className="hero-float-card hero-float-bottom">Made for everyday</span>
        </div>
        <span className="hero-index">01 <i /> A better way to shop</span>
      </section>

      <section aria-labelledby="collections-title" className="content-shell section-block category-section" id="collections">
        <div className="section-heading">
          <div>
            <p className="eyebrow">Find your next favorite</p>
            <h2 id="collections-title">
              {params.search ? `Results for “${params.search}”` : "Shop by category"}
            </h2>
          </div>
          {params.search ? (
            <Link className="section-link" href="/">Browse all categories <span aria-hidden="true">→</span></Link>
          ) : (
            <span className="section-note">A good place to start</span>
          )}
        </div>
        <div aria-label="Product categories" className="category-chips">
          {parentCategories.map((category, index) => (
            <Link className="category-chip" href={`/categories/${category.id}`} key={category.id}>
              <span aria-hidden="true" className={`category-chip-icon category-icon-${index % 4}`}>
                {index % 3 === 0 ? "✦" : index % 3 === 1 ? "◈" : "⌁"}
              </span>
              {category.name}
            </Link>
          ))}
        </div>
      </section>

      {params.search ? (
        <section aria-label="Search results" className="content-shell section-block products-section">
          {searchProducts.length > 0 ? (
            <div className="product-grid">
              {searchProducts.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          ) : (
            <div className="empty-products">
              <span aria-hidden="true">⌕</span>
              <h3>No products found</h3>
              <p>Try another search or browse all products.</p>
              <Link className="button button-outline" href="/">View all products</Link>
            </div>
          )}
        </section>
      ) : (
        <div className="content-shell category-collections">
          {collections.map(({ category, children, products }) => (
            <section aria-labelledby={`category-title-${category.id}`} className="home-category-row" key={category.id}>
              <div className="section-heading home-category-heading">
                <div>
                  <p className="eyebrow">Explore the collection</p>
                  <h2 id={`category-title-${category.id}`}>{category.name}</h2>
                </div>
                <Link className="section-link" href={`/categories/${category.id}`}>
                  See all <span aria-hidden="true">→</span>
                </Link>
              </div>
              {children.length > 0 ? (
                <div aria-label={`${category.name} subcategories`} className="home-subcategory-links">
                  {children.map((child) => (
                    <Link href={`/categories/${child.id}`} key={child.id}>{child.name}</Link>
                  ))}
                </div>
              ) : null}
              {products.length > 0 ? (
                <div className="product-grid home-category-products">
                  {products.slice(0, 4).map((product) => (
                    <ProductCard key={product.id} product={product} />
                  ))}
                </div>
              ) : (
                <p className="category-empty-note">New picks are coming soon.</p>
              )}
            </section>
          ))}
        </div>
      )}

      <section aria-label="Our service promises" className="content-shell promise-strip">
        <article className="promise-item">
          <span aria-hidden="true" className="promise-icon">৳</span>
          <div><h3>Cash on delivery</h3><p>Pay when your order arrives</p></div>
        </article>
        <article className="promise-item">
          <span aria-hidden="true" className="promise-icon">↺</span>
          <div><h3>Easy return</h3><p>Here to help if it is not right</p></div>
        </article>
        <article className="promise-item">
          <span aria-hidden="true" className="promise-icon">↗</span>
          <div><h3>Fast delivery</h3><p>Across Bangladesh</p></div>
        </article>
      </section>
    </main>
  );
}
