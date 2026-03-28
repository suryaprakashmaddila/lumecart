import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { ProductGallery } from "@/components/product/product-gallery";
import { CheckoutButton } from "@/components/product/checkout-button";
import { ProductRecommendations } from "@/components/product/product-recommendations";
import { ViewedProductTracker } from "@/components/product/viewed-product-tracker";
import { WishlistButton } from "@/components/product/wishlist-button";
import { getCurrentUserContext } from "@/lib/auth";
import { hasSupabaseConfig } from "@/lib/env";
import { getRecommendedProducts } from "@/lib/recommendations";
import { getProductByHandle, getProducts } from "@/lib/shopify/client";
import { formatCurrency } from "@/lib/utils";

interface ProductPageProps {
  params: {
    handle: string;
  };
}

export async function generateMetadata({
  params,
}: ProductPageProps): Promise<Metadata> {
  const product = await getProductByHandle(params.handle);

  if (!product) {
    return {
      title: "Product Not Found",
    };
  }

  return {
    title: product.title,
    description: product.description,
    openGraph: {
      images: [product.featuredImage.url],
    },
  };
}

export default async function ProductPage({ params }: ProductPageProps) {
  const [product, catalog] = await Promise.all([
    getProductByHandle(params.handle),
    getProducts(12),
  ]);

  if (!product) {
    notFound();
  }

  let isSaved = false;

  if (hasSupabaseConfig()) {
    const { supabase, user } = await getCurrentUserContext();

    if (supabase && user) {
      const { data: wishlistItem } = await supabase
        .from("wishlist")
        .select("id")
        .eq("user_id", user.id)
        .eq("product_handle", product.handle)
        .maybeSingle();

      isSaved = Boolean(wishlistItem);
    }
  }

  const recommendations = getRecommendedProducts(catalog, {
    currentProduct: product,
    limit: 4,
  });

  return (
    <main className="mx-auto max-w-7xl px-4 pb-20 lg:px-8">
      <div className="grid gap-8 lg:grid-cols-[1.04fr_0.96fr]">
        <ProductGallery product={product} />

        <section className="surface-panel rounded-[2.25rem] p-6 sm:p-8 lg:sticky lg:top-24 lg:h-fit">
          <p className="text-xs uppercase tracking-[0.34em] text-[#ffb389]">
            {product.productType}
          </p>
          <h1 className="mt-3 text-5xl text-white">{product.title}</h1>
          <p className="mt-4 max-w-xl text-base leading-7 text-white/68">
            {product.description}
          </p>

          <div className="mt-6 flex flex-wrap items-end gap-4">
            <div>
              <p className="text-sm uppercase tracking-[0.24em] text-white/45">Price</p>
              <p className="mt-2 text-3xl font-semibold text-white">
                {formatCurrency(product.price, product.currencyCode)}
              </p>
            </div>
            {product.compareAtPrice ? (
              <p className="text-lg text-white/35 line-through">
                {formatCurrency(product.compareAtPrice, product.currencyCode)}
              </p>
            ) : null}
          </div>

          <div className="mt-8 flex flex-wrap gap-2">
            {product.tags.map((tag) => (
              <span
                key={tag}
                className="rounded-full border border-white/10 px-3 py-1 text-xs text-white/70"
              >
                #{tag}
              </span>
            ))}
          </div>

          <div className="mt-8 grid gap-3 sm:grid-cols-2">
            <CheckoutButton merchandiseId={product.variants[0]?.id ?? product.id} />
            <WishlistButton
              snapshot={{
                productId: product.id,
                productHandle: product.handle,
                title: product.title,
                imageUrl: product.featuredImage.url,
                price: product.price,
                currencyCode: product.currencyCode,
              }}
              initialSaved={isSaved}
            />
          </div>

          <div className="mt-10 grid gap-3 rounded-[1.75rem] border border-white/10 bg-black/20 p-5">
            <div className="flex items-center justify-between text-sm text-white/65">
              <span>Vendor</span>
              <span className="text-white">{product.vendor}</span>
            </div>
            <div className="flex items-center justify-between text-sm text-white/65">
              <span>Availability</span>
              <span className="text-white">
                {product.availableForSale ? "Ready to ship" : "Back soon"}
              </span>
            </div>
            <div className="flex items-center justify-between text-sm text-white/65">
              <span>Checkout</span>
              <span className="text-white">Shopify cart redirect</span>
            </div>
          </div>
        </section>
      </div>

      <ProductRecommendations
        currentHandle={product.handle}
        initialProducts={recommendations}
      />
      <ViewedProductTracker handle={product.handle} />
    </main>
  );
}
