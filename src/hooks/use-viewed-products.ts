"use client";

import { useEffect, useState } from "react";

import { VIEWED_PRODUCTS_STORAGE_KEY } from "@/lib/constants";

function readViewedProducts() {
  if (typeof window === "undefined") {
    return [];
  }

  try {
    const stored = window.localStorage.getItem(VIEWED_PRODUCTS_STORAGE_KEY);
    return stored ? (JSON.parse(stored) as string[]) : [];
  } catch {
    return [];
  }
}

function writeViewedProducts(handles: string[]) {
  if (typeof window === "undefined") {
    return handles;
  }

  window.localStorage.setItem(
    VIEWED_PRODUCTS_STORAGE_KEY,
    JSON.stringify(handles.slice(0, 8)),
  );

  return handles.slice(0, 8);
}

function appendViewedProductHandle(handle: string) {
  const current = readViewedProducts().filter((item) => item !== handle);
  return writeViewedProducts([handle, ...current]);
}

export function rememberViewedProduct(handle: string) {
  return appendViewedProductHandle(handle);
}

export function useViewedProducts() {
  const [viewedProducts, setViewedProducts] = useState<string[]>([]);

  useEffect(() => {
    setViewedProducts(readViewedProducts());
  }, []);

  function pushViewedProduct(handle: string) {
    const nextViewedProducts = rememberViewedProduct(handle);
    setViewedProducts(nextViewedProducts);
  }

  return {
    viewedProducts,
    pushViewedProduct,
  };
}
