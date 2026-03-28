"use client";

import Link from "next/link";
import { useDeferredValue, useEffect, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { AlertTriangle, Search, ShieldCheck, Truck } from "lucide-react";

import { ORDER_STATUS_LABELS, ORDER_STATUS_STEPS } from "@/lib/constants";
import type { AdminOrderRecord, OrderStatus } from "@/lib/types";
import { formatCurrency, formatOrderDate, formatRelativeDate } from "@/lib/utils";

interface OrderCommandCenterProps {
  orders: AdminOrderRecord[];
}

type StatusFilter = OrderStatus | "all";
type RiskFilter = AdminOrderRecord["riskLevel"] | "all";

const ADMIN_STATUS_OPTIONS: OrderStatus[] = [...ORDER_STATUS_STEPS, "cancelled"];

export function OrderCommandCenter({ orders }: OrderCommandCenterProps) {
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("all");
  const [riskFilter, setRiskFilter] = useState<RiskFilter>("all");
  const [selectedOrderId, setSelectedOrderId] = useState<string | null>(orders[0]?.id ?? null);
  const [draftStatuses, setDraftStatuses] = useState<Record<string, OrderStatus>>(() =>
    Object.fromEntries(orders.map((order) => [order.id, order.status])),
  );
  const [message, setMessage] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();
  const deferredQuery = useDeferredValue(query);

  useEffect(() => {
    setDraftStatuses(Object.fromEntries(orders.map((order) => [order.id, order.status])));
  }, [orders]);

  const filteredOrders = orders.filter((order) => {
    const queryValue = deferredQuery.trim().toLowerCase();
    const matchesQuery =
      queryValue.length === 0 ||
      order.customerEmail.toLowerCase().includes(queryValue) ||
      (order.customerName ?? "").toLowerCase().includes(queryValue) ||
      (order.shopifyOrderId ?? "").toLowerCase().includes(queryValue) ||
      (order.shippingCity ?? "").toLowerCase().includes(queryValue);

    const matchesStatus =
      statusFilter === "all" || order.status === statusFilter;
    const matchesRisk = riskFilter === "all" || order.riskLevel === riskFilter;

    return matchesQuery && matchesStatus && matchesRisk;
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

  function updateDraftStatus(orderId: string, status: OrderStatus) {
    setDraftStatuses((current) => ({
      ...current,
      [orderId]: status,
    }));
  }

  function saveOrderStatus(orderId: string) {
    const nextStatus = draftStatuses[orderId];
    if (!nextStatus) {
      return;
    }

    setMessage(null);

    startTransition(async () => {
      const response = await fetch(`/api/admin/orders/${orderId}`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          status: nextStatus,
        }),
      });

      const payload = (await response.json().catch(() => ({}))) as {
        error?: string;
      };

      if (!response.ok) {
        setMessage(payload.error ?? "Unable to update this order.");
        return;
      }

      setMessage("Order status updated.");
      router.refresh();
    });
  }

  return (
    <section className="grid gap-5 xl:grid-cols-[0.98fr_1.02fr]">
      <div className="surface-panel rounded-[2rem] p-5">
        <div className="mb-4 flex items-center gap-3 rounded-full border border-white/10 bg-black/20 px-4 py-3">
          <Search className="h-4 w-4 text-white/40" />
          <input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search customer, order id, or destination city"
            className="w-full bg-transparent text-sm text-white outline-none placeholder:text-white/35"
          />
        </div>

        <div className="mb-4 flex flex-wrap gap-2">
          {(["all", ...ADMIN_STATUS_OPTIONS] as const).map((status) => (
            <button
              key={status}
              type="button"
              onClick={() => setStatusFilter(status)}
              className={`rounded-full px-4 py-2 text-sm transition ${
                statusFilter === status
                  ? "bg-[#ff6b2c] text-white"
                  : "border border-white/10 text-white/60 hover:text-white"
              }`}
            >
              {status === "all" ? "All statuses" : ORDER_STATUS_LABELS[status]}
            </button>
          ))}
        </div>

        <div className="mb-5 flex flex-wrap gap-2">
          {(["all", "high", "medium", "low"] as const).map((risk) => (
            <button
              key={risk}
              type="button"
              onClick={() => setRiskFilter(risk)}
              className={`rounded-full px-4 py-2 text-sm capitalize transition ${
                riskFilter === risk
                  ? "border border-[#7ce7ff]/40 bg-[#7ce7ff]/10 text-[#d6f8ff]"
                  : "border border-white/10 text-white/60 hover:text-white"
              }`}
            >
              {risk === "all" ? "All risk" : `${risk} risk`}
            </button>
          ))}
        </div>

        <div className="space-y-3">
          {filteredOrders.map((order) => (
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
              <div className="flex items-start justify-between gap-4">
                <div>
                  <p className="text-sm text-white">
                    {order.shopifyOrderId ?? order.id.slice(0, 8)}
                  </p>
                  <p className="mt-1 text-sm text-white/60">
                    {order.customerName ?? "Unnamed customer"} • {order.customerEmail}
                  </p>
                </div>
                <span className="rounded-full border border-white/10 px-3 py-1 text-xs text-white/70">
                  {order.riskLevel} risk
                </span>
              </div>
              <div className="mt-3 flex items-center justify-between text-sm text-white/55">
                <span>{formatCurrency(order.subtotalAmount, order.currencyCode, 2)}</span>
                <span>{order.shippingCity ?? "Destination pending"}</span>
              </div>
            </button>
          ))}

          {filteredOrders.length === 0 ? (
            <div className="rounded-[1.5rem] border border-dashed border-white/10 p-6 text-sm text-white/55">
              No orders match the current filters.
            </div>
          ) : null}
        </div>
      </div>

      <div className="surface-panel rounded-[2rem] p-6">
        {activeOrder ? (
          <>
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div>
                <p className="text-xs uppercase tracking-[0.3em] text-[#ffb389]">
                  Order command center
                </p>
                <h2 className="mt-2 text-3xl text-white">
                  {activeOrder.shopifyOrderId ?? activeOrder.id.slice(0, 8)}
                </h2>
                <p className="mt-2 text-sm text-white/60">
                  Last changed {formatRelativeDate(activeOrder.updatedAt)}
                </p>
              </div>
              <div className="rounded-[1.5rem] border border-white/10 bg-black/20 px-4 py-3 text-right">
                <p className="text-xs uppercase tracking-[0.24em] text-white/45">Customer</p>
                <p className="mt-2 text-sm text-white">{activeOrder.customerEmail}</p>
              </div>
            </div>

            <div className="mt-8 grid gap-4 md:grid-cols-2">
              <div className="rounded-[1.5rem] border border-white/10 bg-black/20 p-5">
                <div className="mb-4 flex items-center gap-2 text-sm font-medium text-white">
                  <Truck className="h-4 w-4 text-[#7ce7ff]" />
                  Fulfillment controls
                </div>
                <div className="space-y-4">
                  <div>
                    <label className="mb-2 block text-xs uppercase tracking-[0.24em] text-white/45">
                      Admin status update
                    </label>
                    <select
                      value={draftStatuses[activeOrder.id] ?? activeOrder.status}
                      onChange={(event) =>
                        updateDraftStatus(activeOrder.id, event.target.value as OrderStatus)
                      }
                      className="w-full rounded-2xl border border-white/10 bg-[#120f0c] px-4 py-3 text-sm text-white outline-none"
                    >
                      {ADMIN_STATUS_OPTIONS.map((status) => (
                        <option key={status} value={status}>
                          {ORDER_STATUS_LABELS[status]}
                        </option>
                      ))}
                    </select>
                  </div>
                  <button
                    type="button"
                    onClick={() => saveOrderStatus(activeOrder.id)}
                    disabled={
                      isPending ||
                      (draftStatuses[activeOrder.id] ?? activeOrder.status) === activeOrder.status
                    }
                    className="rounded-full bg-[#ff6b2c] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#ff824e] disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    {isPending ? "Saving..." : "Save status change"}
                  </button>
                  {message ? (
                    <p className="text-sm text-[#ffd8c6]">{message}</p>
                  ) : null}
                </div>
              </div>

              <div className="rounded-[1.5rem] border border-white/10 bg-black/20 p-5">
                <div className="mb-4 flex items-center gap-2 text-sm font-medium text-white">
                  <ShieldCheck className="h-4 w-4 text-[#ffb389]" />
                  Risk summary
                </div>
                <div className="space-y-3 text-sm text-white/65">
                  <p>Risk tier: {activeOrder.riskLevel}</p>
                  <p>Items in order: {activeOrder.itemCount}</p>
                  <p>Created: {formatOrderDate(activeOrder.createdAt)}</p>
                  <p>Destination: {activeOrder.shippingCity ?? "Pending address review"}</p>
                </div>
              </div>
            </div>

            <div className="mt-6 grid gap-4 md:grid-cols-2">
              <div className="rounded-[1.5rem] border border-white/10 bg-black/20 p-5">
                <div className="mb-4 flex items-center gap-2 text-sm font-medium text-white">
                  <AlertTriangle className="h-4 w-4 text-[#ffb389]" />
                  Shipment details
                </div>
                <div className="space-y-3 text-sm text-white/65">
                  <p>Total: {formatCurrency(activeOrder.subtotalAmount, activeOrder.currencyCode, 2)}</p>
                  <p>Tracking: {activeOrder.trackingNumber ?? "Not assigned"}</p>
                  <p>
                    ETA:{" "}
                    {activeOrder.estimatedDelivery
                      ? formatOrderDate(activeOrder.estimatedDelivery)
                      : "Awaiting carrier commitment"}
                  </p>
                  {activeOrder.trackingUrl ? (
                    <Link
                      href={activeOrder.trackingUrl}
                      target="_blank"
                      className="inline-flex text-[#7ce7ff] hover:text-white"
                    >
                      Open carrier tracking
                    </Link>
                  ) : null}
                </div>
              </div>
              <div className="rounded-[1.5rem] border border-white/10 bg-black/20 p-5">
                <div className="mb-4 flex items-center gap-2 text-sm font-medium text-white">
                  <ShieldCheck className="h-4 w-4 text-[#7ce7ff]" />
                  Guardrails
                </div>
                <div className="space-y-3 text-sm text-white/65">
                  <p>Route is hidden from non-admin members.</p>
                  <p>All reads and writes still flow through Supabase RLS.</p>
                  <p>Admin mutation scope is limited to status updates only.</p>
                </div>
              </div>
            </div>
          </>
        ) : (
          <div className="grid min-h-[24rem] place-items-center text-center text-white/55">
            Select an order to inspect its controls.
          </div>
        )}
      </div>
    </section>
  );
}
