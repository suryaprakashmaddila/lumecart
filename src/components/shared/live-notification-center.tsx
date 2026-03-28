"use client";

import Link from "next/link";
import Image from "next/image";
import { Heart, PackageCheck, ShoppingBag } from "lucide-react";
import { AnimatePresence, motion } from "framer-motion";

import { useLiveNotifications } from "@/hooks/use-live-notifications";
import { cn, formatRelativeDate } from "@/lib/utils";

const iconMap = {
  purchase: ShoppingBag,
  wishlist: Heart,
  tracking: PackageCheck,
};

export function LiveNotificationCenter() {
  const { notification } = useLiveNotifications();

  return (
    <div className="pointer-events-none fixed bottom-4 left-4 z-50 w-[min(24rem,calc(100vw-2rem))]">
      <AnimatePresence mode="wait">
        {notification ? (
          <motion.div
            key={notification.id}
            initial={{ opacity: 0, y: 24, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 18, scale: 0.98 }}
            transition={{ duration: 0.35, ease: "easeOut" }}
            className="pointer-events-auto"
          >
            <Link
              href={`/products/${notification.productHandle}`}
              className="surface-panel flex items-center gap-3 overflow-hidden rounded-[1.75rem] p-3 shadow-glow"
            >
              <div className="relative h-16 w-16 overflow-hidden rounded-2xl">
                <Image
                  src={notification.imageUrl}
                  alt={notification.productTitle}
                  fill
                  className="object-cover"
                  sizes="64px"
                />
              </div>
              <div className="min-w-0 flex-1">
                <div className="mb-1 flex items-center gap-2 text-xs uppercase tracking-[0.24em] text-[#ffb389]">
                  {(() => {
                    const Icon = iconMap[notification.type];
                    return <Icon className="h-3.5 w-3.5" />;
                  })()}
                  Live
                </div>
                <p className="truncate text-sm font-medium text-white">
                  {notification.actor} in {notification.city}
                </p>
                <p className="truncate text-sm text-white/60">
                  {cn(
                    notification.type === "purchase" && "just checked out",
                    notification.type === "wishlist" && "added this to wishlist",
                    notification.type === "tracking" && "is tracking a recent order",
                  )}{" "}
                  {formatRelativeDate(notification.timestamp)}
                </p>
              </div>
            </Link>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </div>
  );
}
