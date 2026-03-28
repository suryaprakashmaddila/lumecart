import "server-only";

import { notFound, redirect } from "next/navigation";
import { cookies } from "next/headers";

import { hasSupabaseConfig } from "@/lib/env";
import { createServerSupabaseClient } from "@/lib/supabase/server";

function hasSupabaseSessionCookie() {
  const cookieStore = cookies();

  return cookieStore
    .getAll()
    .some((cookie) => cookie.name.startsWith("sb-") || cookie.name.startsWith("supabase-"));
}

export async function getCurrentUserContext() {
  if (!hasSupabaseConfig()) {
    return {
      supabase: null,
      user: null,
      profile: null,
    };
  }

  if (!hasSupabaseSessionCookie()) {
    return {
      supabase: null,
      user: null,
      profile: null,
    };
  }

  const supabase = createServerSupabaseClient();
  const { data: claimsData } = await supabase.auth.getClaims();

  if (!claimsData) {
    return {
      supabase,
      user: null,
      profile: null,
    };
  }

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return {
      supabase,
      user: null,
      profile: null,
    };
  }

  const { data: profile } = await supabase
    .from("users")
    .select("*")
    .eq("id", user.id)
    .maybeSingle();

  return {
    supabase,
    user,
    profile: profile ?? null,
  };
}

export async function requireAuthenticatedContext() {
  const context = await getCurrentUserContext();

  if (!hasSupabaseConfig()) {
    redirect("/auth?setup=1");
  }

  if (!context.user) {
    redirect("/auth");
  }

  return context;
}

export async function requireAdminContext() {
  const context = await requireAuthenticatedContext();

  if (context.profile?.role !== "admin") {
    notFound();
  }

  return context;
}
