import { ProductFeed } from "@/components/feed/product-feed";
import { getCurrentUserContext } from "@/lib/auth";
import { hasSupabaseConfig } from "@/lib/env";
import { getRecommendedProducts } from "@/lib/recommendations";
import { getProducts } from "@/lib/shopify/client";

export default async function Home() {
  const products = await getProducts(6);
  const discovery = getRecommendedProducts(products, {
    currentProduct: products[0],
    limit: 4,
  });

  let wishlistHandles: string[] = [];

  if (hasSupabaseConfig()) {
    const { supabase, user } = await getCurrentUserContext();

    if (supabase && user) {
      const { data: wishlist } = await supabase
        .from("wishlist")
        .select("product_handle")
        .eq("user_id", user.id);

      wishlistHandles = wishlist?.map((item) => item.product_handle) ?? [];
    }
  }

  return (
    <main className="pb-6">
      <ProductFeed
        products={products}
        discovery={discovery}
        wishlistHandles={wishlistHandles}
      />
    </main>
  );
}
