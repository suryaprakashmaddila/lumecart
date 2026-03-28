import type { ShopifyProduct } from "@/lib/types";

interface RecommendationOptions {
  currentProduct?: ShopifyProduct | null;
  seedHandles?: string[];
  limit?: number;
}

function calculateScore(
  candidate: ShopifyProduct,
  currentProduct?: ShopifyProduct | null,
  seedHandles = new Set<string>(),
) {
  let score = candidate.rating;

  if (seedHandles.has(candidate.handle)) {
    score += 8;
  }

  if (!currentProduct) {
    return score;
  }

  if (candidate.productType === currentProduct.productType) {
    score += 4;
  }

  if (candidate.vendor === currentProduct.vendor) {
    score += 1.5;
  }

  const matchingTags = candidate.tags.filter((tag) =>
    currentProduct.tags.includes(tag),
  ).length;

  score += matchingTags * 2;

  const priceGap = Math.abs(candidate.price - currentProduct.price);
  if (priceGap <= 20) {
    score += 2;
  } else if (priceGap <= 45) {
    score += 1;
  }

  return score;
}

export function getRecommendedProducts(
  products: ShopifyProduct[],
  options: RecommendationOptions = {},
) {
  const { currentProduct, seedHandles = [], limit = 4 } = options;
  const seedHandleSet = new Set(seedHandles);

  return [...products]
    .filter((product) => product.availableForSale)
    .filter((product) => product.handle !== currentProduct?.handle)
    .map((product) => ({
      product,
      score: calculateScore(product, currentProduct, seedHandleSet),
    }))
    .sort((left, right) => right.score - left.score)
    .slice(0, limit)
    .map(({ product }) => product);
}
