"use client";

import type { ShopifyProduct } from "@/lib/types";
import { ProductSlideCard } from "@/components/feed/product-slide-card";

interface ProductFeedProps {
  products: ShopifyProduct[];
  discovery: ShopifyProduct[];
  wishlistHandles: string[];
}

export function ProductFeed({
  products,
  discovery,
  wishlistHandles,
}: ProductFeedProps) {
  return (
    <div className="feed-scroll h-[calc(100svh-5.5rem)] overflow-y-auto px-4 pb-8 lg:px-8">
      {products.map((product, index) => (
        <section key={product.id} className="feed-section py-3">
          <ProductSlideCard
            product={product}
            index={index}
            discovery={index === 0 ? discovery : []}
            initialSaved={wishlistHandles.includes(product.handle)}
          />
        </section>
      ))}
    </div>
  );
}
