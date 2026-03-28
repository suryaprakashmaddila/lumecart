"use client";

import { ArrowRight, Lock, Mail, UserRound } from "lucide-react";
import { motion } from "framer-motion";

import { useAuthForm, type AuthMode } from "@/hooks/use-auth-form";
import { cn } from "@/lib/utils";

interface AuthPanelProps {
  initialMode?: AuthMode;
  nextPath?: string;
}

export function AuthPanel({
  initialMode = "login",
  nextPath = "/dashboard",
}: AuthPanelProps) {
  const { mode, setMode, message, error, isPending, handleSubmit } =
    useAuthForm(initialMode, nextPath);

  return (
    <div className="surface-panel rounded-[2rem] p-6 shadow-glow sm:p-8">
      <div className="mb-6 flex rounded-full border border-white/10 bg-white/5 p-1">
        {(["login", "signup"] as const).map((item) => (
          <button
            key={item}
            type="button"
            onClick={() => setMode(item)}
            className={cn(
              "relative flex-1 rounded-full px-4 py-3 text-sm font-medium capitalize transition",
              mode === item ? "text-white" : "text-white/65 hover:text-white",
            )}
          >
            {mode === item ? (
              <motion.span
                layoutId="auth-toggle"
                className="absolute inset-0 rounded-full bg-white/10"
                transition={{ type: "spring", bounce: 0.2, duration: 0.45 }}
              />
            ) : null}
            <span className="relative z-10">{item}</span>
          </button>
        ))}
      </div>

      <div className="mb-6 space-y-2">
        <p className="text-xs uppercase tracking-[0.32em] text-[#ffb389]">
          Secure access
        </p>
        <h2 className="text-3xl text-white">
          {mode === "login" ? "Welcome back to the feed." : "Create your member profile."}
        </h2>
        <p className="text-sm text-white/70">
          Save products, unlock your order dashboard, and continue your checkout on any device.
        </p>
      </div>

      <form className="space-y-4" onSubmit={handleSubmit}>
        {mode === "signup" ? (
          <label className="block space-y-2">
            <span className="text-xs uppercase tracking-[0.24em] text-white/55">
              Full name
            </span>
            <div className="flex items-center gap-3 rounded-2xl border border-white/10 bg-black/20 px-4 py-3">
              <UserRound className="h-4 w-4 text-white/50" />
              <input
                required
                name="fullName"
                type="text"
                placeholder="Avery Miller"
                className="w-full bg-transparent text-sm text-white outline-none placeholder:text-white/35"
              />
            </div>
          </label>
        ) : null}

        <label className="block space-y-2">
          <span className="text-xs uppercase tracking-[0.24em] text-white/55">
            Email
          </span>
          <div className="flex items-center gap-3 rounded-2xl border border-white/10 bg-black/20 px-4 py-3">
            <Mail className="h-4 w-4 text-white/50" />
            <input
              required
              name="email"
              type="email"
              placeholder="you@example.com"
              className="w-full bg-transparent text-sm text-white outline-none placeholder:text-white/35"
            />
          </div>
        </label>

        <label className="block space-y-2">
          <span className="text-xs uppercase tracking-[0.24em] text-white/55">
            Password
          </span>
          <div className="flex items-center gap-3 rounded-2xl border border-white/10 bg-black/20 px-4 py-3">
            <Lock className="h-4 w-4 text-white/50" />
            <input
              required
              minLength={6}
              name="password"
              type="password"
              placeholder="At least 6 characters"
              className="w-full bg-transparent text-sm text-white outline-none placeholder:text-white/35"
            />
          </div>
        </label>

        {error ? (
          <p className="rounded-2xl border border-[#ff6b2c]/30 bg-[#ff6b2c]/10 px-4 py-3 text-sm text-[#ffd8c6]">
            {error}
          </p>
        ) : null}

        {message ? (
          <p className="rounded-2xl border border-emerald-400/20 bg-emerald-400/10 px-4 py-3 text-sm text-emerald-100">
            {message}
          </p>
        ) : null}

        <button
          type="submit"
          disabled={isPending}
          className="flex w-full items-center justify-center gap-2 rounded-full bg-[#ff6b2c] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#ff824e] disabled:cursor-not-allowed disabled:opacity-70"
        >
          {isPending
            ? "Working..."
            : mode === "login"
              ? "Continue to dashboard"
              : "Create account"}
          <ArrowRight className="h-4 w-4" />
        </button>
      </form>
    </div>
  );
}
