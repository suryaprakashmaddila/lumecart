"use client";

import { useDeferredValue, useEffect, useState, useTransition } from "react";
import { Package, Search, Truck } from "lucide-react";

import { ORDER_STATUS_LABELS, ORDER_STATUS_STEPS } from "@/lib/constants";
import type { OrderRow, OrderStatus } from "@/lib/types";
import { formatCurrency, formatOrderDate } from "@/lib/utils";

interface OrdersPanelProps {
  orders: OrderRow[];
}

type OrderFilter = OrderStatus | "all";

function getStatusStepIndex(status: OrderStatus) {
  return Math.max(ORDER_STATUS_STEPS.indexOf(status), 0);
}

export function OrdersPanel({ orders }: OrdersPanelProps) {
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<OrderFilter>("all");
  const [selectedOrderId, setSelectedOrderId] = useState<string | null>(orders[0]?.id ?? null);
  const [isPending, startTransition] = useTransition();
  const deferredQuery = useDeferredValue(query);

  const filteredOrders = orders.filter((order) => {
    const matchesFilter = filter === "all" || order.status === filter;
    const queryValue = deferredQuery.trim().toLowerCase();
    const matchesQuery =
      queryValue.length === 0 ||
      order.id.toLowerCase().includes(queryValue) ||
      (order.shopify_order_id ?? "").toLowerCase().includes(queryValue) ||
      (order.tracking_number ?? "").toLowerCase().includes(queryValue);

    return matchesFilter && matchesQuery;
  });

  useEffect(() => {
    if (filteredOrders.length === 0) {
      setSelectedOrderId(null);
      return;
    }

    if (!filteredOrders.some((order) => order.id === selectedOrderId)) {
      setSelectedOrderId(filteredOrders[0].id);
    }
  }, [filteredOrders, selectedOrderId]);

  const activeOrder =
    filteredOrders.find((order) => order.id === selectedOrderId) ?? filteredOrders[0] ?? null;

  return (
    <div className="grid gap-5 lg:grid-cols-[0.92fr_1.08fr]">
      <div className="surface-panel rounded-[2rem] p-5">
        <div className="mb-4 flex items-center gap-3 rounded-full border border-white/10 bg-black/20 px-4 py-3">
          <Search className="h-4 w-4 text-white/40" />
          <input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search by order, Shopify id, or tracking number"
            className="w-full bg-transparent text-sm text-white outline-none placeholder:text-white/35"
          />
        </div>

        <div className="mb-5 flex flex-wrap gap-2">
          {(["all", ...ORDER_STATUS_STEPS] as const).map((status) => (
            <button
              key={status}
              type="button"
              onClick={() => startTransition(() => setFilter(status))}
              className={`rounded-full px-4 py-2 text-sm transition ${
                filter === status
                  ? "bg-[#ff6b2c] text-white"
                  : "border border-white/10 text-white/60 hover:text-white"
              }`}
            >
              {status === "all" ? "All" : ORDER_STATUS_LABELS[status]}
            </button>
          ))}
        </div>

        <div className="space-y-3">
          {filteredOrders.length === 0 ? (
            <div className="rounded-[1.5rem] border border-dashed border-white/10 p-6 text-sm text-white/55">
              No orders match that filter yet.
            </div>
          ) : (
            filteredOrders.map((order) => (
              <button
                key={order.id}
                type="button"
                onClick={() => setSelectedOrderId(order.id)}
                className={`w-full rounded-[1.5rem] border px-4 py-4 text-left transition ${
                  activeOrder?.id === order.id
                    ? "border-[#ff6b2c]/45 bg-[#ff6b2c]/10"
                    : "border-white/10 bg-white/[0.03] hover:border-white/20"
                }`}
              >
                <div className="flex items-center justify-between gap-4">
                  <div>
                    <p className="text-sm text-white">{order.shopify_order_id ?? order.id.slice(0, 8)}</p>
                    <p className="mt-1 text-xs uppercase tracking-[0.22em] text-white/45">
                      {formatOrderDate(order.created_at)}
                    </p>
                  </div>
                  <span className="rounded-full border border-white/10 px-3 py-1 text-xs text-white/70">
                    {ORDER_STATUS_LABELS[order.status]}
                  </span>
                </div>
                <div className="mt-3 flex items-center justify-between text-sm text-white/65">
                  <span>{formatCurrency(order.subtotal_amount, order.currency_code, 2)}</span>
                  <span>{order.tracking_number ?? "Tracking pending"}</span>
                </div>
              </button>
            ))
          )}
        </div>
      </div>

      <div className="surface-panel rounded-[2rem] p-6">
        {activeOrder ? (
          <>
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div>
                <p className="text-xs uppercase tracking-[0.3em] text-[#ffb389]">
                  Order tracking
                </p>
                <h3 className="mt-2 text-3xl text-white">
                  {activeOrder.shopify_order_id ?? activeOrder.id.slice(0, 8)}
                </h3>
                <p className="mt-2 text-sm text-white/60">
                  Tracking number: {activeOrder.tracking_number ?? "Will appear once the order ships."}
                </p>
              </div>
              <div className="rounded-[1.5rem] border border-white/10 bg-black/20 px-4 py-3 text-right">
                <p className="text-xs uppercase tracking-[0.24em] text-white/45">Status</p>
                <p className="mt-2 text-lg text-white">{ORDER_STATUS_LABELS[activeOrder.status]}</p>
              </div>
            </div>

            <div className="mt-8 grid gap-4 md:grid-cols-2">
              <div className="rounded-[1.5rem] border border-white/10 bg-black/20 p-5">
                <div className="mb-4 flex items-center gap-2 text-sm font-medium text-white">
                  <Package className="h-4 w-4 text-[#ffb389]" />
                  Order summary
                </div>
                <div className="space-y-3 text-sm text-white/65">
                  <p>Placed on {formatOrderDate(activeOrder.created_at)}</p>
                  <p>Total: {formatCurrency(activeOrder.subtotal_amount, activeOrder.currency_code, 2)}</p>
                  <p>
                    ETA: {activeOrder.estimated_delivery ? formatOrderDate(activeOrder.estimated_delivery) : "Awaiting carrier scan"}
                  </p>
                </div>
              </div>
              <div className="rounded-[1.5rem] border border-white/10 bg-black/20 p-5">
                <div className="mb-4 flex items-center gap-2 text-sm font-medium text-white">
                  <Truck className="h-4 w-4 text-[#7ce7ff]" />
                  Shipment progress
                </div>
                <div className="space-y-5">
                  {ORDER_STATUS_STEPS.map((step, index) => {
                    const currentIndex = getStatusStepIndex(activeOrder.status);
                    const isComplete = index <= currentIndex && activeOrder.status !== "cancelled";
                    const isCurrent = index === currentIndex && activeOrder.status !== "cancelled";

                    return (
                      <div key={step} className="flex items-center gap-4">
                        <div
                          className={`grid h-9 w-9 place-items-center rounded-full border text-sm ${
                            isComplete
                              ? "border-[#ff6b2c] bg-[#ff6b2c] text-white"
                              : "border-white/10 text-white/35"
                          }`}
                        >
                          {index + 1}
                        </div>
                        <div>
                          <p className={isCurrent ? "text-white" : "text-white/65"}>
                            {ORDER_STATUS_LABELS[step]}
                          </p>
                          <p className="text-xs text-white/35">
                            {index < currentIndex ? "Completed" : isCurrent ? "Current step" : "Up next"}
                          </p>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          </>
        ) : (
          <div className="grid min-h-[24rem] place-items-center text-center">
            <div>
              <p className="text-xl text-white">Select an order to inspect its live status.</p>
              <p className="mt-2 text-sm text-white/55">
                Filtered list updates {isPending ? "now..." : "instantly"} as you search.
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
