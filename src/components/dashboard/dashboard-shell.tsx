import type { OrderRow, UserProfile, WishlistRow } from "@/lib/types";
import { formatCompactNumber } from "@/lib/utils";
import { OrdersPanel } from "@/components/dashboard/orders-panel";
import { WishlistGrid } from "@/components/dashboard/wishlist-grid";

interface DashboardShellProps {
  profile: UserProfile | null;
  orders: OrderRow[];
  wishlist: WishlistRow[];
}

export function DashboardShell({
  profile,
  orders,
  wishlist,
}: DashboardShellProps) {
  const activeOrders = orders.filter((order) => order.status !== "delivered").length;
  const deliveredOrders = orders.filter((order) => order.status === "delivered").length;

  return (
    <main className="mx-auto max-w-7xl px-4 pb-20 pt-24 lg:px-8">
      <section className="grid gap-5 lg:grid-cols-[1.08fr_0.92fr]">
        <div className="surface-panel rounded-[2.25rem] p-6 sm:p-8">
          <p className="text-xs uppercase tracking-[0.32em] text-[#ffb389]">Protected dashboard</p>
          <h1 className="mt-3 text-4xl text-white sm:text-5xl">
            {profile?.full_name ? `Hi, ${profile.full_name.split(" ")[0]}.` : "Welcome back."}
          </h1>
          <p className="mt-4 max-w-2xl text-base text-white/68">
            Track every shipment, review your saved products, and keep the feed synced with your
            member activity across devices.
          </p>
        </div>
        <div className="grid gap-4 sm:grid-cols-3 lg:grid-cols-1 xl:grid-cols-3">
          <div className="surface-panel rounded-[1.75rem] p-5">
            <p className="text-xs uppercase tracking-[0.24em] text-white/45">Open orders</p>
            <p className="mt-3 text-3xl text-white">{formatCompactNumber(activeOrders)}</p>
          </div>
          <div className="surface-panel rounded-[1.75rem] p-5">
            <p className="text-xs uppercase tracking-[0.24em] text-white/45">Delivered</p>
            <p className="mt-3 text-3xl text-white">{formatCompactNumber(deliveredOrders)}</p>
          </div>
          <div className="surface-panel rounded-[1.75rem] p-5">
            <p className="text-xs uppercase tracking-[0.24em] text-white/45">Wishlist</p>
            <p className="mt-3 text-3xl text-white">{formatCompactNumber(wishlist.length)}</p>
          </div>
        </div>
      </section>

      <section className="mt-8">
        <OrdersPanel orders={orders} />
      </section>

      <section className="mt-8 space-y-6">
        <div>
          <p className="text-xs uppercase tracking-[0.3em] text-[#ffb389]">Saved for later</p>
          <h2 className="mt-2 text-3xl text-white">Wishlist snapshot</h2>
        </div>
        <WishlistGrid items={wishlist.slice(0, 3)} />
      </section>
    </main>
  );
}
