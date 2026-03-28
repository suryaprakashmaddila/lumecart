"use client";

import { ArrowUpRight } from "lucide-react";
import { useState, useTransition } from "react";

import { cn } from "@/lib/utils";

interface CheckoutButtonProps {
  merchandiseId: string;
  className?: string;
}

export function CheckoutButton({
  merchandiseId,
  className,
}: CheckoutButtonProps) {
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  function handleCheckout() {
    setError(null);

    startTransition(async () => {
      const response = await fetch("/api/checkout", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          merchandiseId,
        }),
      });

      const payload = (await response.json().catch(() => ({}))) as {
        checkoutUrl?: string;
        error?: string;
      };

      if (!response.ok || !payload.checkoutUrl) {
        setError(payload.error ?? "Checkout is unavailable right now.");
        return;
      }

      window.location.assign(payload.checkoutUrl);
    });
  }

  return (
    <div className="space-y-2">
      <button
        type="button"
        onClick={handleCheckout}
        disabled={isPending}
        className={cn(
          "flex items-center justify-center gap-2 rounded-full border border-white/10 bg-white/95 px-5 py-3 text-sm font-semibold text-[#120f0c] transition hover:bg-white disabled:cursor-not-allowed disabled:opacity-70",
          className,
        )}
      >
        {isPending ? "Redirecting..." : "Checkout on Shopify"}
        <ArrowUpRight className="h-4 w-4" />
      </button>
      {error ? <p className="text-xs text-[#ffd8c6]">{error}</p> : null}
    </div>
  );
}
