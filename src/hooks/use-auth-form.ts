"use client";

import type { FormEvent } from "react";
import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";

import { createBrowserSupabaseClient } from "@/lib/supabase/client";

export type AuthMode = "login" | "signup";

export function useAuthForm(initialMode: AuthMode, nextPath: string) {
  const router = useRouter();
  const [mode, setMode] = useState<AuthMode>(initialMode);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const formData = new FormData(event.currentTarget);
    const fullName = String(formData.get("fullName") ?? "").trim();
    const email = String(formData.get("email") ?? "").trim();
    const password = String(formData.get("password") ?? "").trim();

    setError(null);
    setMessage(null);

    const supabase = createBrowserSupabaseClient();

    if (!supabase) {
      setError("Add your Supabase keys to enable authentication.");
      return;
    }

    startTransition(async () => {
      if (mode === "login") {
        const { error: loginError } = await supabase.auth.signInWithPassword({
          email,
          password,
        });

        if (loginError) {
          setError(loginError.message);
          return;
        }

        router.push(nextPath);
        router.refresh();
        return;
      }

      const emailRedirectTo =
        typeof window !== "undefined"
          ? new URL(
              `/api/auth/callback?next=${encodeURIComponent(nextPath)}`,
              window.location.origin,
            ).toString()
          : undefined;

      const { data, error: signupError } = await supabase.auth.signUp({
        email,
        password,
        options: {
          data: {
            full_name: fullName,
          },
          emailRedirectTo,
        },
      });

      if (signupError) {
        setError(signupError.message);
        return;
      }

      if (data.session) {
        router.push(nextPath);
        router.refresh();
        return;
      }

      setMessage("Account created. Check your inbox to confirm access.");
    });
  }

  return {
    mode,
    setMode,
    message,
    error,
    isPending,
    handleSubmit,
  };
}
