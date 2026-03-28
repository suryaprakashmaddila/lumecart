import Image from "next/image";
import Link from "next/link";

import { WishlistButton } from "@/components/product/wishlist-button";
import type { WishlistRow } from "@/lib/types";
import { formatCurrency } from "@/lib/utils";

interface WishlistGridProps {
  items: WishlistRow[];
}

export function WishlistGrid({ items }: WishlistGridProps) {
  if (items.length === 0) {
    return (
      <div className="rounded-[1.75rem] border border-dashed border-white/10 p-8 text-center text-white/55">
        Save products from the feed to build your shortlist here.
      </div>
    );
  }

  return (
    <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
      {items.map((item) => (
        <div
          key={item.id}
          className="surface-panel overflow-hidden rounded-[1.75rem]"
        >
          <div className="relative aspect-[4/5] overflow-hidden">
            <Image
              src={item.image_url}
              alt={item.title}
              fill
              className="object-cover"
              sizes="(max-width: 1280px) 50vw, 25vw"
            />
          </div>
          <div className="space-y-4 p-4">
            <div>
              <p className="text-xs uppercase tracking-[0.24em] text-[#ffb389]">Wishlist</p>
              <h3 className="mt-2 text-2xl text-white">{item.title}</h3>
              <p className="mt-2 text-sm text-white/60">
                {formatCurrency(item.price, item.currency_code)}
              </p>
            </div>
            <div className="flex flex-col gap-3">
              <Link
                href={`/products/${item.product_handle}`}
                className="rounded-full bg-[#ff6b2c] px-4 py-3 text-center text-sm font-semibold text-white transition hover:bg-[#ff824e]"
              >
                Open product
              </Link>
              <WishlistButton
                snapshot={{
                  productId: item.product_id,
                  productHandle: item.product_handle,
                  title: item.title,
                  imageUrl: item.image_url,
                  price: item.price,
                  currencyCode: item.currency_code,
                }}
                initialSaved
              />
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}
