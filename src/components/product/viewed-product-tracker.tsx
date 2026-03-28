"use client";

import { useEffect } from "react";

import { rememberViewedProduct } from "@/hooks/use-viewed-products";

interface ViewedProductTrackerProps {
  handle: string;
}

export function ViewedProductTracker({ handle }: ViewedProductTrackerProps) {
  useEffect(() => {
    rememberViewedProduct(handle);
  }, [handle]);

  return null;
}
