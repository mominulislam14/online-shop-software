import Link from "next/link";

import AddToCartButton from "@/components/AddToCartButton";
import type { Product } from "@/lib/api";
import { shopConfig } from "@/lib/shop-config";

export default function ProductCard({ product }: { product: Product }) {
  const discount = product.old_price
    ? Math.max(
        0,
        Math.round(
          ((Number(product.old_price) - Number(product.price)) /
            Number(product.old_price)) *
            100,
        ),
      )
    : 0;

  return (
    <article className="product-card">
      <Link
        aria-label={`View ${product.name}`}
        className="product-image-link"
        href={`/products/${product.id}`}
      >
        <div className="product-image-frame">
          {product.image ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img alt={product.name} className="product-image" src={product.image} />
          ) : (
            <div aria-label="No product image available" className="product-image-placeholder">
              <span aria-hidden="true">✳</span>
              <span>Product image</span>
            </div>
          )}
          {discount > 0 ? <span className="discount-badge">-{discount}%</span> : null}
          <span className={`stock-badge${product.stock > 0 && product.stock < 9 ? " stock-low" : ""}`}>
            <i aria-hidden="true" />
            {product.stock > 0
              ? product.stock < 9
                ? `Only ${product.stock} left`
                : "In stock"
              : "Out of stock"}
          </span>
        </div>
        <div className="product-card-copy">
          <p className="product-category">{product.category_name}</p>
          <h3>{product.name}</h3>
          <div className="product-pricing">
            <span className="product-price">{shopConfig.currency} {product.price}</span>
            {product.old_price ? (
              <span className="product-old-price">{shopConfig.currency} {product.old_price}</span>
            ) : null}
          </div>
        </div>
      </Link>
      <div className="product-card-action">
        <AddToCartButton product={product} />
      </div>
    </article>
  );
}
