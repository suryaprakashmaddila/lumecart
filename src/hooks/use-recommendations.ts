"use client";

import { useDeferredValue, useEffect, useState, useTransition } from "react";

import type { ShopifyProduct } from "@/lib/types";
import { useViewedProducts } from "@/hooks/use-viewed-products";

interface UseRecommendationsOptions {
  currentHandle?: string;
  initialProducts: ShopifyProduct[];
}

export function useRecommendations({
  currentHandle,
  initialProducts,
}: UseRecommendationsOptions) {
  const { viewedProducts } = useViewedProducts();
  const deferredViewedProducts = useDeferredValue(viewedProducts.join(","));
  const [products, setProducts] = useState(initialProducts);
  const [isPending, startTransition] = useTransition();

  useEffect(() => {
    const params = new URLSearchParams();

    if (currentHandle) {
      params.set("handle", currentHandle);
    }

    if (deferredViewedProducts) {
      params.set("viewed", deferredViewedProducts);
    }

    if (!params.toString()) {
      return;
    }

    const controller = new AbortController();

    async function loadRecommendations() {
      try {
        const response = await fetch(`/api/recommendations?${params.toString()}`, {
          signal: controller.signal,
          cache: "no-store",
        });

        if (!response.ok) {
          return;
        }

        const payload = (await response.json()) as {
          products?: ShopifyProduct[];
        };

        if (!payload.products?.length) {
          return;
        }

        startTransition(() => {
          setProducts(payload.products ?? initialProducts);
        });
      } catch (error) {
        if ((error as DOMException).name !== "AbortError") {
          console.error("Unable to refresh recommendations.", error);
        }
      }
    }

    void loadRecommendations();

    return () => controller.abort();
  }, [currentHandle, deferredViewedProducts, initialProducts]);

  return {
    products,
    isPending,
  };
}
