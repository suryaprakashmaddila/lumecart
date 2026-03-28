"use client";

import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Sparkles, TrendingUp } from "lucide-react";
import { motion } from "framer-motion";

import { CheckoutButton } from "@/components/product/checkout-button";
import { WishlistButton } from "@/components/product/wishlist-button";
import type { ShopifyProduct } from "@/lib/types";
import { formatCompactNumber, formatCurrency } from "@/lib/utils";

interface ProductSlideCardProps {
  product: ShopifyProduct;
  index: number;
  initialSaved?: boolean;
  discovery?: ShopifyProduct[];
}

export function ProductSlideCard({
  product,
  index,
  initialSaved = false,
  discovery = [],
}: ProductSlideCardProps) {
  const socialProof = 1320 + index * 380;

  return (
    <motion.article
      initial={{ opacity: 0, y: 34 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.3 }}
      transition={{ duration: 0.4, ease: "easeOut" }}
      className="grid min-h-[calc(100svh-6.75rem)] gap-5 lg:grid-cols-[1.08fr_0.92fr]"
    >
      <div className="surface-panel relative overflow-hidden rounded-[2.25rem]">
        <motion.div
          whileHover={{ scale: 1.03 }}
          transition={{ type: "spring", stiffness: 150, damping: 18 }}
          className="absolute inset-0"
        >
          <Image
            src={product.featuredImage.url}
            alt={product.featuredImage.altText ?? product.title}
            fill
            priority={index === 0}
            className="object-cover"
            sizes="(max-width: 1024px) 100vw, 58vw"
          />
        </motion.div>
        <div className="absolute inset-0 bg-gradient-to-t from-black via-black/30 to-transparent" />
        <div className="absolute inset-x-0 top-0 flex items-center justify-between p-5">
          <span className="rounded-full border border-white/15 bg-black/35 px-3 py-1 text-xs uppercase tracking-[0.24em] text-[#ffb389]">
            Drop {String(index + 1).padStart(2, "0")}
          </span>
          <span className="rounded-full border border-white/15 bg-black/35 px-3 py-1 text-xs text-white/80">
            {formatCompactNumber(socialProof)} watching
          </span>
        </div>
        <div className="absolute inset-x-0 bottom-0 space-y-3 p-6">
          <div className="flex items-center gap-2 text-xs uppercase tracking-[0.28em] text-white/70">
            <TrendingUp className="h-3.5 w-3.5 text-[#ffb389]" />
            Trending in the vertical feed
          </div>
          <div className="flex flex-wrap gap-2">
            {product.tags.map((tag) => (
              <span
                key={tag}
                className="rounded-full border border-white/10 bg-white/10 px-3 py-1 text-xs text-white/80"
              >
                #{tag}
              </span>
            ))}
          </div>
        </div>
      </div>

      <div className="surface-panel flex flex-col justify-between rounded-[2.25rem] p-6 sm:p-8">
        <div>
          {index === 0 ? (
            <div className="mb-6 max-w-xl">
              <p className="text-xs uppercase tracking-[0.34em] text-[#ffb389]">
                TikTok-style commerce reel
              </p>
              <h1 className="mt-3 text-4xl text-white sm:text-5xl">
                Scroll premium drops like a short-form product stream.
              </h1>
              <p className="mt-4 text-base text-white/70">
                LUMECART pairs motion-first storytelling, Shopify checkout, and member dashboards
                inside one mobile-first storefront.
              </p>
            </div>
          ) : (
            <p className="mb-6 text-xs uppercase tracking-[0.34em] text-[#ffb389]">
              Swipe to discover the next drop
            </p>
          )}

          <div className="mb-6 flex items-center gap-3 text-sm text-white/60">
            <span className="rounded-full border border-white/10 px-3 py-1">
              {product.productType}
            </span>
            <span>{product.vendor}</span>
          </div>

          <div className="mb-6 flex items-end justify-between gap-6">
            <div>
              <h2 className="text-4xl text-white">{product.title}</h2>
              <p className="mt-4 max-w-xl text-base leading-7 text-white/68">
                {product.description}
              </p>
            </div>
            <div className="text-right">
              <p className="text-sm uppercase tracking-[0.24em] text-white/45">Now live</p>
              <p className="mt-2 text-2xl font-semibold text-white">
                {formatCurrency(product.price, product.currencyCode)}
              </p>
              {product.compareAtPrice ? (
                <p className="text-sm text-white/35 line-through">
                  {formatCurrency(product.compareAtPrice, product.currencyCode)}
                </p>
              ) : null}
            </div>
          </div>

          <div className="flex flex-col gap-3 sm:flex-row">
            <Link
              href={`/products/${product.handle}`}
              className="flex items-center justify-center gap-2 rounded-full bg-[#ff6b2c] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#ff824e]"
            >
              Open product
              <ArrowRight className="h-4 w-4" />
            </Link>
            <CheckoutButton
              merchandiseId={product.variants[0]?.id ?? product.id}
              className="sm:min-w-[12.5rem]"
            />
            <WishlistButton
              snapshot={{
                productId: product.id,
                productHandle: product.handle,
                title: product.title,
                imageUrl: product.featuredImage.url,
                price: product.price,
                currencyCode: product.currencyCode,
              }}
              initialSaved={initialSaved}
            />
          </div>
        </div>

        {discovery.length > 0 ? (
          <div className="mt-10 grid gap-3 rounded-[1.75rem] border border-white/10 bg-black/20 p-4">
            <div className="flex items-center gap-2 text-xs uppercase tracking-[0.28em] text-[#ffb389]">
              <Sparkles className="h-3.5 w-3.5" />
              Recommendation engine preview
            </div>
            <div className="grid gap-3 sm:grid-cols-3">
              {discovery.slice(0, 3).map((item) => (
                <Link
                  key={item.handle}
                  href={`/products/${item.handle}`}
                  className="rounded-[1.25rem] border border-white/10 bg-white/5 p-4 transition hover:border-white/20 hover:bg-white/10"
                >
                  <p className="text-sm font-medium text-white">{item.title}</p>
                  <p className="mt-1 text-xs text-white/55">{item.productType}</p>
                </Link>
              ))}
            </div>
          </div>
        ) : null}
      </div>
    </motion.article>
  );
}
