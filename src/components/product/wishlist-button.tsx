"use client";

import { Heart } from "lucide-react";
import { usePathname, useRouter } from "next/navigation";
import { useState, useTransition } from "react";

import type { WishlistSnapshot } from "@/lib/types";
import { cn } from "@/lib/utils";

interface WishlistButtonProps {
  snapshot: WishlistSnapshot;
  initialSaved?: boolean;
  className?: string;
}

export function WishlistButton({
  snapshot,
  initialSaved = false,
  className,
}: WishlistButtonProps) {
  const pathname = usePathname();
  const router = useRouter();
  const [saved, setSaved] = useState(initialSaved);
  const [message, setMessage] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  function handleToggle() {
    setMessage(null);

    startTransition(async () => {
      const response = await fetch("/api/wishlist", {
        method: saved ? "DELETE" : "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(saved ? { productHandle: snapshot.productHandle } : snapshot),
      });

      const payload = (await response.json().catch(() => ({}))) as {
        error?: string;
      };

      if (response.status === 401) {
        router.push(`/auth?next=${encodeURIComponent(pathname)}`);
        return;
      }

      if (!response.ok) {
        setMessage(payload.error ?? "Unable to update your wishlist.");
        return;
      }

      setSaved(!saved);
      router.refresh();
    });
  }

  return (
    <div className="space-y-2">
      <button
        type="button"
        onClick={handleToggle}
        disabled={isPending}
        className={cn(
          "flex items-center justify-center gap-2 rounded-full border px-5 py-3 text-sm font-medium transition disabled:cursor-not-allowed disabled:opacity-70",
          saved
            ? "border-[#ff6b2c]/50 bg-[#ff6b2c]/12 text-[#ffd8c6]"
            : "border-white/10 text-white/80 hover:border-white/20 hover:text-white",
          className,
        )}
      >
        <Heart className={cn("h-4 w-4", saved && "fill-current")} />
        {saved ? "Saved" : "Wishlist"}
      </button>
      {message ? <p className="text-xs text-[#ffd8c6]">{message}</p> : null}
    </div>
  );
}
