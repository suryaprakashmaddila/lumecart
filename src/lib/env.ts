const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";
const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseKey =
  process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ??
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
const shopifyStoreDomain = process.env.SHOPIFY_STORE_DOMAIN;
const shopifyStorefrontAccessToken = process.env.SHOPIFY_STOREFRONT_ACCESS_TOKEN;
const shopifyApiVersion = process.env.SHOPIFY_STOREFRONT_API_VERSION ?? "2026-01";

export const env = {
  siteUrl,
  supabaseUrl,
  supabaseKey,
  shopifyStoreDomain,
  shopifyStorefrontAccessToken,
  shopifyApiVersion,
};

export function hasSupabaseConfig() {
  return Boolean(env.supabaseUrl && env.supabaseKey);
}

export function hasShopifyConfig() {
  return Boolean(env.shopifyStoreDomain && env.shopifyStorefrontAccessToken);
}

export function getSupabasePublicConfig() {
  if (!hasSupabaseConfig()) {
    return null;
  }

  return {
    url: env.supabaseUrl!,
    key: env.supabaseKey!,
  };
}

export function getShopifyConfig() {
  if (!hasShopifyConfig()) {
    return null;
  }

  return {
    storeDomain: env.shopifyStoreDomain!,
    storefrontAccessToken: env.shopifyStorefrontAccessToken!,
    apiVersion: env.shopifyApiVersion,
  };
}
