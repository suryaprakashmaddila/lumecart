"use client";

import { useEffect, useState, useTransition } from "react";

import type { LiveNotification } from "@/lib/types";

export function useLiveNotifications() {
  const [queue, setQueue] = useState<LiveNotification[]>([]);
  const [activeIndex, setActiveIndex] = useState(0);
  const [isPending, startTransition] = useTransition();

  useEffect(() => {
    const controller = new AbortController();

    async function loadNotifications() {
      try {
        const response = await fetch("/api/notifications", {
          signal: controller.signal,
          cache: "no-store",
        });

        if (!response.ok) {
          return;
        }

        const payload = (await response.json()) as {
          notifications?: LiveNotification[];
        };

        if (!payload.notifications?.length) {
          return;
        }

        startTransition(() => {
          setQueue(payload.notifications ?? []);
          setActiveIndex(0);
        });
      } catch (error) {
        if ((error as DOMException).name !== "AbortError") {
          console.error("Unable to load live notifications.", error);
        }
      }
    }

    void loadNotifications();

    return () => controller.abort();
  }, []);

  useEffect(() => {
    if (queue.length <= 1) {
      return;
    }

    const interval = window.setInterval(() => {
      setActiveIndex((currentIndex) => (currentIndex + 1) % queue.length);
    }, 4200);

    return () => window.clearInterval(interval);
  }, [queue]);

  return {
    notification: queue[activeIndex] ?? null,
    isPending,
  };
}
