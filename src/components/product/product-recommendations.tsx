"use client";

import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { motion } from "framer-motion";

import { useRecommendations } from "@/hooks/use-recommendations";
import type { ShopifyProduct } from "@/lib/types";
import { formatCurrency } from "@/lib/utils";

interface ProductRecommendationsProps {
  currentHandle: string;
  initialProducts: ShopifyProduct[];
}

export function ProductRecommendations({
  currentHandle,
  initialProducts,
}: ProductRecommendationsProps) {
  const { products, isPending } = useRecommendations({
    currentHandle,
    initialProducts,
  });

  return (
    <section className="mt-20">
      <div className="mb-8 flex items-end justify-between gap-4">
        <div>
          <p className="text-xs uppercase tracking-[0.3em] text-[#ffb389]">
            Recommended next
          </p>
          <h2 className="mt-2 text-3xl text-white">Based on your recent views</h2>
        </div>
        <span className="text-sm text-white/45">
          {isPending ? "Refreshing suggestions..." : "Updated from your feed activity"}
        </span>
      </div>

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        {products.map((product, index) => (
          <motion.div
            key={product.handle}
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{ delay: index * 0.06, duration: 0.35 }}
          >
            <Link
              href={`/products/${product.handle}`}
              className="surface-panel group block overflow-hidden rounded-[1.75rem]"
            >
              <div className="relative aspect-[4/5] overflow-hidden">
                <Image
                  src={product.featuredImage.url}
                  alt={product.featuredImage.altText ?? product.title}
                  fill
                  className="object-cover transition duration-500 group-hover:scale-105"
                  sizes="(max-width: 1280px) 50vw, 25vw"
                />
              </div>
              <div className="space-y-3 p-4">
                <p className="text-xs uppercase tracking-[0.24em] text-[#ffb389]">
                  {product.productType}
                </p>
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <h3 className="text-xl text-white">{product.title}</h3>
                    <p className="mt-1 text-sm text-white/55">{product.vendor}</p>
                  </div>
                  <ArrowRight className="mt-1 h-4 w-4 text-white/45 transition group-hover:translate-x-1 group-hover:text-white" />
                </div>
                <p className="text-sm text-white/65">
                  {product.description.slice(0, 82)}
                  {product.description.length > 82 ? "..." : ""}
                </p>
                <p className="text-sm font-semibold text-white">
                  {formatCurrency(product.price, product.currencyCode)}
                </p>
              </div>
            </Link>
          </motion.div>
        ))}
      </div>
    </section>
  );
}
