import "server-only";

import { cache } from "react";

import { env, hasShopifyConfig } from "@/lib/env";
import { MOCK_PRODUCTS } from "@/lib/mock-data";
import {
  CREATE_CART_MUTATION,
  PRODUCT_BY_HANDLE_QUERY,
  PRODUCTS_QUERY,
} from "@/lib/shopify/queries";
import type { ProductImage, ProductVariant, ShopifyProduct } from "@/lib/types";

interface ShopifyMoney {
  amount: string;
  currencyCode: string;
}

interface ShopifyImageNode {
  url: string;
  altText: string | null;
  width: number | null;
  height: number | null;
}

interface ShopifyVariantNode {
  id: string;
  title: string;
  availableForSale: boolean;
  price: ShopifyMoney;
  compareAtPrice: ShopifyMoney | null;
}

interface ShopifyProductNode {
  id: string;
  handle: string;
  title: string;
  description: string;
  vendor: string;
  productType: string;
  tags: string[];
  availableForSale: boolean;
  onlineStoreUrl: string | null;
  featuredImage: ShopifyImageNode | null;
  images: {
    edges: Array<{
      node: ShopifyImageNode;
    }>;
  };
  variants: {
    edges: Array<{
      node: ShopifyVariantNode;
    }>;
  };
}

interface ProductsQueryResult {
  products: {
    edges: Array<{
      node: ShopifyProductNode;
    }>;
  };
}

interface ProductByHandleResult {
  product: ShopifyProductNode | null;
}

interface CartCreateResult {
  cartCreate: {
    cart: {
      id: string;
      checkoutUrl: string;
    } | null;
    userErrors: Array<{
      field: string[] | null;
      message: string;
    }>;
  };
}

function normalizeImage(image: ShopifyImageNode | null): ProductImage {
  return (
    image ?? {
      url: MOCK_PRODUCTS[0].featuredImage.url,
      altText: MOCK_PRODUCTS[0].featuredImage.altText,
      width: MOCK_PRODUCTS[0].featuredImage.width,
      height: MOCK_PRODUCTS[0].featuredImage.height,
    }
  );
}

function normalizeVariant(variant: ShopifyVariantNode): ProductVariant {
  return {
    id: variant.id,
    title: variant.title,
    availableForSale: variant.availableForSale,
    price: Number(variant.price.amount),
    compareAtPrice: variant.compareAtPrice
      ? Number(variant.compareAtPrice.amount)
      : null,
    currencyCode: variant.price.currencyCode,
  };
}

function normalizeProduct(node: ShopifyProductNode): ShopifyProduct {
  const variants = node.variants.edges.map(({ node: variant }) =>
    normalizeVariant(variant),
  );
  const leadVariant = variants[0];
  const images = node.images.edges.map(({ node: image }) => normalizeImage(image));
  const featuredImage = normalizeImage(node.featuredImage ?? images[0] ?? null);

  return {
    id: node.id,
    handle: node.handle,
    title: node.title,
    description: node.description,
    vendor: node.vendor,
    productType: node.productType,
    tags: node.tags,
    availableForSale: node.availableForSale,
    featuredImage,
    images: images.length > 0 ? images : [featuredImage],
    variants,
    price: leadVariant?.price ?? 0,
    compareAtPrice: leadVariant?.compareAtPrice ?? null,
    currencyCode: leadVariant?.currencyCode ?? "USD",
    rating: 4.7,
    onlineStoreUrl: node.onlineStoreUrl,
  };
}

function getStorefrontEndpoint() {
  const storeDomain = env.shopifyStoreDomain;

  if (!storeDomain) {
    throw new Error("Missing Shopify store domain.");
  }

  const normalizedDomain = storeDomain.startsWith("http")
    ? new URL(storeDomain).hostname
    : storeDomain;

  return `https://${normalizedDomain}/api/${env.shopifyApiVersion}/graphql.json`;
}

async function shopifyFetch<T>({
  query,
  variables,
}: {
  query: string;
  variables?: Record<string, unknown>;
}) {
  if (!hasShopifyConfig()) {
    throw new Error("Shopify Storefront API credentials are missing.");
  }

  const response = await fetch(getStorefrontEndpoint(), {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "Shopify-Storefront-Private-Token": env.shopifyStorefrontAccessToken!,
    },
    body: JSON.stringify({
      query,
      variables,
    }),
  });

  if (!response.ok) {
    throw new Error(`Shopify request failed with status ${response.status}.`);
  }

  const payload = (await response.json()) as {
    data?: T;
    errors?: Array<{ message: string }>;
  };

  if (payload.errors?.length) {
    throw new Error(payload.errors.map((error) => error.message).join(", "));
  }

  if (!payload.data) {
    throw new Error("Shopify returned an empty response.");
  }

  return payload.data;
}

export const getProducts = cache(async (first = 8) => {
  if (!hasShopifyConfig()) {
    return MOCK_PRODUCTS.slice(0, first);
  }

  try {
    const data = await shopifyFetch<ProductsQueryResult>({
      query: PRODUCTS_QUERY,
      variables: { first },
    });

    return data.products.edges.map(({ node }) => normalizeProduct(node));
  } catch (error) {
    console.error("Falling back to mock Shopify products.", error);
    return MOCK_PRODUCTS.slice(0, first);
  }
});

export const getProductByHandle = cache(async (handle: string) => {
  if (!hasShopifyConfig()) {
    return MOCK_PRODUCTS.find((product) => product.handle === handle) ?? null;
  }

  try {
    const data = await shopifyFetch<ProductByHandleResult>({
      query: PRODUCT_BY_HANDLE_QUERY,
      variables: { handle },
    });

    return data.product ? normalizeProduct(data.product) : null;
  } catch (error) {
    console.error(`Falling back to mock product for handle ${handle}.`, error);
    return MOCK_PRODUCTS.find((product) => product.handle === handle) ?? null;
  }
});

export async function createCheckoutUrl(
  merchandiseId: string,
  quantity = 1,
) {
  if (!hasShopifyConfig()) {
    throw new Error("Add Shopify Storefront credentials to enable checkout redirects.");
  }

  const data = await shopifyFetch<CartCreateResult>({
    query: CREATE_CART_MUTATION,
    variables: {
      lines: [{ merchandiseId, quantity }],
    },
  });

  const userErrors = data.cartCreate.userErrors;
  if (userErrors.length > 0) {
    throw new Error(userErrors.map((error) => error.message).join(", "));
  }

  const checkoutUrl = data.cartCreate.cart?.checkoutUrl;
  if (!checkoutUrl) {
    throw new Error("Shopify did not return a checkout URL.");
  }

  return checkoutUrl;
}
