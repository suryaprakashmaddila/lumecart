"use client";

import Image from "next/image";
import { AnimatePresence, motion } from "framer-motion";
import { useState } from "react";

import type { ShopifyProduct } from "@/lib/types";
import { cn } from "@/lib/utils";

interface ProductGalleryProps {
  product: ShopifyProduct;
}

export function ProductGallery({ product }: ProductGalleryProps) {
  const [activeImageIndex, setActiveImageIndex] = useState(0);
  const activeImage = product.images[activeImageIndex] ?? product.featuredImage;

  return (
    <div className="space-y-4">
      <div className="surface-panel relative aspect-[4/5] overflow-hidden rounded-[2rem]">
        <AnimatePresence mode="wait">
          <motion.div
            key={activeImage.url}
            initial={{ opacity: 0.2, scale: 1.03 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0.1, scale: 0.98 }}
            transition={{ duration: 0.35, ease: "easeOut" }}
            className="absolute inset-0"
          >
            <Image
              src={activeImage.url}
              alt={activeImage.altText ?? product.title}
              fill
              priority
              className="object-cover"
              sizes="(max-width: 1024px) 100vw, 50vw"
            />
          </motion.div>
        </AnimatePresence>
        <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/70 to-transparent p-6">
          <p className="text-xs uppercase tracking-[0.3em] text-[#ffb389]">
            Swipe-ready imagery
          </p>
          <p className="mt-2 max-w-sm text-sm text-white/75">
            Built to feel premium in-feed, then hold up in the detail view on mobile and desktop.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-3 gap-3 sm:grid-cols-4">
        {product.images.map((image, index) => (
          <button
            key={image.url}
            type="button"
            onClick={() => setActiveImageIndex(index)}
            className={cn(
              "surface-panel relative aspect-square overflow-hidden rounded-[1.25rem] transition",
              activeImageIndex === index && "ring-2 ring-[#ff6b2c]",
            )}
          >
            <Image
              src={image.url}
              alt={image.altText ?? product.title}
              fill
              className="object-cover"
              sizes="120px"
            />
          </button>
        ))}
      </div>
    </div>
  );
}
