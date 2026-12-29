import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";

import ProductPurchasePanel from "@/components/ProductPurchasePanel";
import { getCategories, getProduct } from "@/lib/api";

type ProductPageProps = {
  params: Promise<{ id: string }>;
};

export default function ProductPage({ params }: ProductPageProps) {
  return (
    <Suspense fallback={<main className="content-shell product-page product-loading"><p className="loading-copy">Finding this good thing for you...</p></main>}>
      <ProductContent params={params} />
    </Suspense>
  );
}

async function ProductContent({ params }: ProductPageProps) {
  const [{ id }, categories] = await Promise.all([params, getCategories()]);
  const product = await getProduct(id);
  if (!product) notFound();

  const category = categories.find((item) => item.id === product.category) ?? null;
  const parent = category?.parent
    ? categories.find((item) => item.id === category.parent) ?? null
    : null;

  return (
    <main className="content-shell product-page">
      <nav aria-label="Breadcrumb" className="breadcrumbs product-breadcrumbs">
        <Link href="/">Home</Link><span aria-hidden="true">/</span>
        {parent && category ? <><Link href={`/categories/${parent.id}`}>{parent.name}</Link><span aria-hidden="true">/</span></> : null}
        {category ? <><Link href={`/categories/${category.id}`}>{category.name}</Link><span aria-hidden="true">/</span></> : null}
        <span aria-current="page">{product.name}</span>
      </nav>
      <div className="product-detail-layout">
        <div className="product-detail-visual">
          {product.image ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img alt={product.name} src={product.image} />
          ) : <div aria-label="No product image available" className="product-detail-placeholder"><span aria-hidden="true">✳</span><span>Product image</span></div>}
          <span className="product-detail-image-caption"><span aria-hidden="true">✦</span> A good find from {category?.name ?? "our collection"}</span>
        </div>
        <section aria-labelledby="product-title" className="product-detail-copy">
          <p className="eyebrow">Thoughtfully picked for you</p>
          <h1 id="product-title">{product.name}</h1>
          <ProductPurchasePanel product={product} />
        </section>
      </div>
    </main>
  );
}
