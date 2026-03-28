import Link from "next/link";
import { Heart, LayoutDashboard, ShieldCheck, Sparkles } from "lucide-react";

import { SignOutButton } from "@/components/auth/sign-out-button";
import { getCurrentUserContext } from "@/lib/auth";
import { hasSupabaseConfig } from "@/lib/env";
import { toInitials } from "@/lib/utils";

export async function SiteHeader() {
  let user:
    | {
        id: string;
        email?: string;
        fullName?: string;
        isAdmin?: boolean;
      }
    | null = null;

  if (hasSupabaseConfig()) {
    const { user: authUser, profile } = await getCurrentUserContext();

    if (authUser) {
      user = {
        id: authUser.id,
        email: authUser.email ?? undefined,
        fullName:
          profile?.full_name ??
          (authUser.user_metadata.full_name as string | undefined),
        isAdmin: profile?.role === "admin",
      };
    }
  }

  return (
    <header className="fixed inset-x-0 top-0 z-50 px-4 pt-4 lg:px-8">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 rounded-full border border-white/10 bg-black/30 px-4 py-3 backdrop-blur-xl">
        <div className="flex items-center gap-4">
          <Link href="/" className="flex items-center gap-3">
            <span className="grid h-10 w-10 place-items-center rounded-full bg-[#ff6b2c] text-sm font-semibold text-white">
              LC
            </span>
            <div>
              <p className="font-display text-lg leading-none text-white">LUMECART</p>
              <p className="text-xs uppercase tracking-[0.28em] text-white/45">
                Motion commerce
              </p>
            </div>
          </Link>
          <span className="hidden rounded-full border border-white/10 px-3 py-1 text-xs text-white/55 lg:inline-flex">
            {hasSupabaseConfig() ? "Connected stack" : "Demo mode"}
          </span>
        </div>

        <div className="flex items-center gap-2">
          <Link
            href="/"
            className="hidden items-center gap-2 rounded-full px-4 py-2 text-sm text-white/70 transition hover:text-white md:flex"
          >
            <Sparkles className="h-4 w-4" />
            Feed
          </Link>
          <Link
            href="/wishlist"
            className="hidden items-center gap-2 rounded-full px-4 py-2 text-sm text-white/70 transition hover:text-white md:flex"
          >
            <Heart className="h-4 w-4" />
            Wishlist
          </Link>
          {user ? (
            <>
              {user.isAdmin ? (
                <Link
                  href="/admin"
                  className="hidden items-center gap-2 rounded-full px-4 py-2 text-sm text-white/70 transition hover:text-white lg:flex"
                >
                  <ShieldCheck className="h-4 w-4" />
                  Admin
                </Link>
              ) : null}
              <Link
                href="/dashboard"
                className="flex items-center gap-2 rounded-full border border-white/10 px-4 py-2 text-sm text-white/80 transition hover:border-white/20 hover:text-white"
              >
                <LayoutDashboard className="h-4 w-4" />
                Dashboard
              </Link>
              <div className="hidden items-center gap-3 rounded-full border border-white/10 px-3 py-2 lg:flex">
                <span className="grid h-9 w-9 place-items-center rounded-full bg-white/10 text-sm font-semibold text-white">
                  {toInitials(user.fullName ?? user.email)}
                </span>
                <div className="text-left">
                  <p className="text-sm text-white">{user.fullName ?? "Member"}</p>
                  <p className="text-xs text-white/45">{user.email}</p>
                </div>
              </div>
              <div className="hidden lg:block">
                <SignOutButton />
              </div>
            </>
          ) : (
            <Link
              href="/auth"
              className="rounded-full bg-white px-5 py-2 text-sm font-medium text-[#120f0c] transition hover:bg-[#fff1e8]"
            >
              Sign in
            </Link>
          )}
        </div>
      </div>
    </header>
  );
}
