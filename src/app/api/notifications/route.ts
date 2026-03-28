import { LIVE_NOTIFICATION_CITIES, LIVE_NOTIFICATION_NAMES } from "@/lib/constants";
import { getProducts } from "@/lib/shopify/client";
import type { LiveNotification } from "@/lib/types";

export async function GET() {
  const products = await getProducts(6);

  const notifications: LiveNotification[] = products.map((product, index) => {
    const type = (["purchase", "wishlist", "tracking"] as const)[index % 3];

    return {
      id: `${product.handle}-${index}`,
      actor: LIVE_NOTIFICATION_NAMES[index % LIVE_NOTIFICATION_NAMES.length],
      city: LIVE_NOTIFICATION_CITIES[index % LIVE_NOTIFICATION_CITIES.length],
      type,
      productTitle: product.title,
      productHandle: product.handle,
      imageUrl: product.featuredImage.url,
      timestamp: new Date(Date.now() - (index + 1) * 7 * 60 * 1000).toISOString(),
    };
  });

  return Response.json(
    {
      notifications,
    },
    {
      headers: {
        "Cache-Control": "no-store",
      },
    },
  );
}
