import { getRecommendedProducts } from "@/lib/recommendations";
import { getProductByHandle, getProducts } from "@/lib/shopify/client";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const handle = searchParams.get("handle");
  const viewed = searchParams
    .get("viewed")
    ?.split(",")
    .filter(Boolean) ?? [];

  const [products, currentProduct] = await Promise.all([
    getProducts(12),
    handle ? getProductByHandle(handle) : Promise.resolve(null),
  ]);

  const recommendations = getRecommendedProducts(products, {
    currentProduct,
    seedHandles: viewed,
    limit: 4,
  });

  return Response.json({
    products: recommendations,
  });
}
