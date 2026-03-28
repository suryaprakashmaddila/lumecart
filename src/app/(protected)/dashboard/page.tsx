import { DashboardShell } from "@/components/dashboard/dashboard-shell";
import { requireAuthenticatedContext } from "@/lib/auth";

export const dynamic = "force-dynamic";

export default async function DashboardPage() {
  const { supabase, user } = await requireAuthenticatedContext();

  const [profileResult, ordersResult, wishlistResult] = await Promise.all([
    supabase.from("users").select("*").eq("id", user!.id).maybeSingle(),
    supabase
      .from("orders")
      .select("*")
      .eq("user_id", user!.id)
      .order("created_at", { ascending: false }),
    supabase
      .from("wishlist")
      .select("*")
      .eq("user_id", user!.id)
      .order("created_at", { ascending: false }),
  ]);

  return (
    <DashboardShell
      profile={profileResult.data ?? null}
      orders={ordersResult.data ?? []}
      wishlist={wishlistResult.data ?? []}
    />
  );
}
