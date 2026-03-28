import { redirect } from "next/navigation";

import { AuthPanel } from "@/components/auth/auth-panel";
import { SetupPanel } from "@/components/auth/setup-panel";
import { getCurrentUserContext } from "@/lib/auth";
import { hasSupabaseConfig } from "@/lib/env";

interface AuthPageProps {
  searchParams?: {
    mode?: string;
    next?: string;
    setup?: string;
  };
}

export default async function AuthPage({ searchParams }: AuthPageProps) {
  const nextPath =
    typeof searchParams?.next === "string" && searchParams.next.startsWith("/")
      ? searchParams.next
      : "/dashboard";
  const initialMode = searchParams?.mode === "signup" ? "signup" : "login";

  if (hasSupabaseConfig()) {
    const { user } = await getCurrentUserContext();

    if (user) {
      redirect(nextPath);
    }
  }

  const needsSetup = !hasSupabaseConfig() || searchParams?.setup === "1";

  return (
    <main className="mx-auto max-w-7xl px-4 pb-16 lg:px-8">
      <div className="grid gap-6 lg:grid-cols-[1.1fr_0.9fr]">
        <section className="surface-panel overflow-hidden rounded-[2.5rem] p-6 sm:p-8">
          <div className="relative isolate overflow-hidden rounded-[2rem] bg-hero-radial p-8 sm:p-10">
            <div className="absolute inset-0 bg-gradient-to-br from-[#ff6b2c]/10 via-transparent to-[#7ce7ff]/10" />
            <div className="relative z-10 max-w-2xl">
              <p className="text-xs uppercase tracking-[0.34em] text-[#ffb389]">
                Member access
              </p>
              <h1 className="mt-4 text-5xl text-white sm:text-6xl">
                Sign in to keep your feed, wishlist, and orders in sync.
              </h1>
              <p className="mt-5 max-w-xl text-base leading-7 text-white/68">
                This storefront uses Supabase authentication to power secure member sessions and
                protected order dashboards.
              </p>
              <div className="mt-10 grid gap-4 sm:grid-cols-3">
                <div className="rounded-[1.75rem] border border-white/10 bg-black/20 p-5">
                  <p className="text-sm text-white">Persistent sessions</p>
                  <p className="mt-2 text-xs uppercase tracking-[0.24em] text-white/45">
                    SSR auth + middleware refresh
                  </p>
                </div>
                <div className="rounded-[1.75rem] border border-white/10 bg-black/20 p-5">
                  <p className="text-sm text-white">Protected member routes</p>
                  <p className="mt-2 text-xs uppercase tracking-[0.24em] text-white/45">
                    Dashboard and wishlist
                  </p>
                </div>
                <div className="rounded-[1.75rem] border border-white/10 bg-black/20 p-5">
                  <p className="text-sm text-white">RLS-ready data model</p>
                  <p className="mt-2 text-xs uppercase tracking-[0.24em] text-white/45">
                    Users, orders, wishlist
                  </p>
                </div>
              </div>
            </div>
          </div>
        </section>
        <section>
          {needsSetup ? (
            <SetupPanel />
          ) : (
            <AuthPanel initialMode={initialMode} nextPath={nextPath} />
          )}
        </section>
      </div>
    </main>
  );
}
