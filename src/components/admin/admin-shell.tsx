import Image from "next/image";
import { LockKeyhole, ShieldCheck, Sparkles, Users, Wallet } from "lucide-react";

import { OrderCommandCenter } from "@/components/admin/order-command-center";
import type {
  AdminMetrics,
  AdminOrderRecord,
  AdminUserRecord,
  AdminWishlistInsight,
  UserProfile,
} from "@/lib/types";
import { formatCompactNumber, formatCurrency, formatOrderDate } from "@/lib/utils";

interface AdminShellProps {
  adminProfile: UserProfile | null;
  metrics: AdminMetrics;
  orders: AdminOrderRecord[];
  users: AdminUserRecord[];
  wishlistInsights: AdminWishlistInsight[];
}

function SecurityPosturePanel() {
  const checks = [
    "SSR claims validation before protected admin rendering",
    "Row-level security backed by a private admin helper function",
    "Admin links rendered only for elevated users",
    "Scoped status mutation instead of broad write access",
  ];

  return (
    <div className="surface-panel rounded-[2rem] p-5">
      <div className="flex items-center gap-2 text-sm font-medium text-white">
        <ShieldCheck className="h-4 w-4 text-[#7ce7ff]" />
        Security posture
      </div>
      <div className="mt-5 space-y-3">
        {checks.map((check) => (
          <div
            key={check}
            className="rounded-[1.25rem] border border-white/10 bg-black/20 px-4 py-3 text-sm text-white/68"
          >
            {check}
          </div>
        ))}
      </div>
    </div>
  );
}

export function AdminShell({
  adminProfile,
  metrics,
  orders,
  users,
  wishlistInsights,
}: AdminShellProps) {
  const highRiskOrders = orders.filter((order) => order.riskLevel === "high").slice(0, 4);
  const recentMembers = users.slice(0, 6);

  return (
    <main className="mx-auto max-w-7xl px-4 pb-20 lg:px-8">
      <section className="grid gap-5 xl:grid-cols-[1.05fr_0.95fr]">
        <div className="surface-panel rounded-[2.25rem] p-6 sm:p-8">
          <p className="text-xs uppercase tracking-[0.32em] text-[#ffb389]">
            Secure admin control room
          </p>
          <h1 className="mt-3 text-4xl text-white sm:text-5xl">
            {adminProfile?.full_name
              ? `Welcome back, ${adminProfile.full_name.split(" ")[0]}.`
              : "LUMECART administration."}
          </h1>
          <p className="mt-4 max-w-3xl text-base leading-7 text-white/68">
            Review live commerce health, triage operational risk, and update fulfillment state
            without exposing broad write access to the rest of the storefront.
          </p>

          <div className="mt-8 grid gap-4 md:grid-cols-2">
            <div className="rounded-[1.75rem] border border-white/10 bg-black/20 p-5">
              <div className="flex items-center gap-2 text-sm text-white">
                <LockKeyhole className="h-4 w-4 text-[#ffb389]" />
                Access model
              </div>
              <p className="mt-3 text-sm leading-6 text-white/65">
                Admin routes are protected on the server, hidden from non-admin navigation, and
                backed by Supabase policies that distinguish members from operators.
              </p>
            </div>
            <div className="rounded-[1.75rem] border border-white/10 bg-black/20 p-5">
              <div className="flex items-center gap-2 text-sm text-white">
                <Sparkles className="h-4 w-4 text-[#7ce7ff]" />
                Operations focus
              </div>
              <p className="mt-3 text-sm leading-6 text-white/65">
                The panel emphasizes monitoring, order triage, member signals, and wishlist demand
                rather than broad catalog editing.
              </p>
            </div>
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-2">
          <div className="surface-panel rounded-[1.75rem] p-5">
            <div className="flex items-center gap-2 text-sm text-white/65">
              <Wallet className="h-4 w-4 text-[#ffb389]" />
              Gross merchandise value
            </div>
            <p className="mt-3 text-3xl text-white">
              {formatCurrency(metrics.totalRevenue, "USD", 2)}
            </p>
            <p className="mt-2 text-sm text-white/45">
              {formatCompactNumber(metrics.totalOrders)} total orders
            </p>
          </div>
          <div className="surface-panel rounded-[1.75rem] p-5">
            <div className="flex items-center gap-2 text-sm text-white/65">
              <ShieldCheck className="h-4 w-4 text-[#7ce7ff]" />
              Pending review
            </div>
            <p className="mt-3 text-3xl text-white">
              {formatCompactNumber(metrics.pendingReview)}
            </p>
            <p className="mt-2 text-sm text-white/45">Orders needing operator attention</p>
          </div>
          <div className="surface-panel rounded-[1.75rem] p-5">
            <div className="flex items-center gap-2 text-sm text-white/65">
              <Users className="h-4 w-4 text-[#ffb389]" />
              Members
            </div>
            <p className="mt-3 text-3xl text-white">
              {formatCompactNumber(metrics.memberCount)}
            </p>
            <p className="mt-2 text-sm text-white/45">
              {metrics.adminCount} admin account{metrics.adminCount === 1 ? "" : "s"}
            </p>
          </div>
          <div className="surface-panel rounded-[1.75rem] p-5">
            <div className="flex items-center gap-2 text-sm text-white/65">
              <Sparkles className="h-4 w-4 text-[#7ce7ff]" />
              Wishlisted items
            </div>
            <p className="mt-3 text-3xl text-white">
              {formatCompactNumber(metrics.wishlistItems)}
            </p>
            <p className="mt-2 text-sm text-white/45">
              AOV {formatCurrency(metrics.averageOrderValue, "USD", 2)}
            </p>
          </div>
        </div>
      </section>

      <section className="mt-8 grid gap-5 xl:grid-cols-[1.12fr_0.88fr]">
        <OrderCommandCenter orders={orders} />

        <div className="space-y-5">
          <SecurityPosturePanel />

          <div className="surface-panel rounded-[2rem] p-5">
            <div className="flex items-center gap-2 text-sm font-medium text-white">
              <ShieldCheck className="h-4 w-4 text-[#ffb389]" />
              High-risk queue
            </div>
            <div className="mt-5 space-y-3">
              {highRiskOrders.length > 0 ? (
                highRiskOrders.map((order) => (
                  <div
                    key={order.id}
                    className="rounded-[1.5rem] border border-white/10 bg-black/20 px-4 py-4"
                  >
                    <div className="flex items-center justify-between gap-3">
                      <p className="text-sm text-white">
                        {order.shopifyOrderId ?? order.id.slice(0, 8)}
                      </p>
                      <span className="rounded-full border border-[#ff6b2c]/30 bg-[#ff6b2c]/10 px-3 py-1 text-xs text-[#ffd8c6]">
                        high risk
                      </span>
                    </div>
                    <p className="mt-2 text-sm text-white/60">
                      {order.customerEmail} • {order.shippingCity ?? "Destination pending"}
                    </p>
                    <p className="mt-2 text-sm text-white/45">
                      {formatCurrency(order.subtotalAmount, order.currencyCode, 2)} •{" "}
                      {formatOrderDate(order.createdAt)}
                    </p>
                  </div>
                ))
              ) : (
                <div className="rounded-[1.5rem] border border-dashed border-white/10 p-5 text-sm text-white/55">
                  No high-risk orders are flagged right now.
                </div>
              )}
            </div>
          </div>
        </div>
      </section>

      <section className="mt-8 grid gap-5 xl:grid-cols-[0.98fr_1.02fr]">
        <div className="surface-panel rounded-[2rem] p-5">
          <div className="flex items-center gap-2 text-sm font-medium text-white">
            <Users className="h-4 w-4 text-[#7ce7ff]" />
            Recent member activity
          </div>
          <div className="mt-5 space-y-3">
            {recentMembers.map((member) => (
              <div
                key={member.id}
                className="flex items-center justify-between gap-4 rounded-[1.5rem] border border-white/10 bg-black/20 px-4 py-4"
              >
                <div>
                  <p className="text-sm text-white">{member.fullName ?? member.email}</p>
                  <p className="mt-1 text-sm text-white/55">{member.email}</p>
                </div>
                <div className="text-right text-sm text-white/55">
                  <p>{member.orderCount} orders</p>
                  <p>{member.wishlistCount} saved</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="surface-panel rounded-[2rem] p-5">
          <div className="flex items-center gap-2 text-sm font-medium text-white">
            <Sparkles className="h-4 w-4 text-[#ffb389]" />
            Wishlist demand pulse
          </div>
          <div className="mt-5 grid gap-3">
            {wishlistInsights.slice(0, 4).map((product) => (
              <div
                key={product.productHandle}
                className="flex items-center gap-4 rounded-[1.5rem] border border-white/10 bg-black/20 p-3"
              >
                <div className="relative h-20 w-20 overflow-hidden rounded-[1.1rem]">
                  <Image
                    src={product.imageUrl}
                    alt={product.title}
                    fill
                    className="object-cover"
                    sizes="80px"
                  />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm text-white">{product.title}</p>
                  <p className="mt-1 text-sm text-white/55">
                    {product.saves} saves • {formatCurrency(product.price, product.currencyCode)}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    </main>
  );
}
