import { WishlistGrid } from "@/components/dashboard/wishlist-grid";
import { requireAuthenticatedContext } from "@/lib/auth";

export const dynamic = "force-dynamic";

export default async function WishlistPage() {
  const { supabase, user } = await requireAuthenticatedContext();

  const { data: wishlist } = await supabase
    .from("wishlist")
    .select("*")
    .eq("user_id", user!.id)
    .order("created_at", { ascending: false });

  return (
    <main className="mx-auto max-w-7xl px-4 pb-20 lg:px-8">
      <section className="surface-panel rounded-[2.25rem] p-6 sm:p-8">
        <p className="text-xs uppercase tracking-[0.32em] text-[#ffb389]">Protected wishlist</p>
        <h1 className="mt-3 text-4xl text-white sm:text-5xl">Your saved product shortlist</h1>
        <p className="mt-4 max-w-2xl text-base text-white/68">
          Everything you bookmark from the feed lands here so it is ready for a later checkout.
        </p>
      </section>

      <section className="mt-8">
        <WishlistGrid items={wishlist ?? []} />
      </section>
    </main>
  );
}
