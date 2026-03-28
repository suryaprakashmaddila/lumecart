import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";

import { getSupabasePublicConfig, hasSupabaseConfig } from "@/lib/env";
import type { Database } from "@/lib/supabase/database.types";

export async function GET(request: NextRequest) {
  const next = request.nextUrl.searchParams.get("next");
  const redirectPath = next && next.startsWith("/") ? next : "/dashboard";

  if (!hasSupabaseConfig()) {
    return NextResponse.redirect(new URL("/auth?setup=1", request.url));
  }

  const code = request.nextUrl.searchParams.get("code");

  if (code) {
    const config = getSupabasePublicConfig();
    if (!config) {
      return NextResponse.redirect(new URL("/auth?setup=1", request.url));
    }

    const response = NextResponse.redirect(new URL(redirectPath, request.url));
    const supabase = createServerClient<Database>(config.url, config.key, {
      cookies: {
        getAll() {
          return request.cookies.getAll();
        },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value, options }) =>
            response.cookies.set(name, value, options),
          );
        },
      },
    });

    await supabase.auth.exchangeCodeForSession(code);
    return response;
  }

  return NextResponse.redirect(new URL(redirectPath, request.url));
}
