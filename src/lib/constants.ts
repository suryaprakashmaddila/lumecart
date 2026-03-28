import type { OrderStatus } from "@/lib/types";

export const ORDER_STATUS_STEPS: OrderStatus[] = [
  "pending",
  "confirmed",
  "packed",
  "shipped",
  "delivered",
];

export const ORDER_STATUS_LABELS: Record<OrderStatus, string> = {
  pending: "Placed",
  confirmed: "Confirmed",
  packed: "Packed",
  shipped: "In Transit",
  delivered: "Delivered",
  cancelled: "Cancelled",
};

export const LIVE_NOTIFICATION_NAMES = [
  "Aria",
  "Noah",
  "Maya",
  "Ethan",
  "Lina",
  "Kai",
  "Riya",
  "Jules",
];

export const LIVE_NOTIFICATION_CITIES = [
  "Brooklyn",
  "Austin",
  "Seattle",
  "Chicago",
  "Los Angeles",
  "Miami",
  "Denver",
  "Portland",
];

export const VIEWED_PRODUCTS_STORAGE_KEY = "lumecart:viewed-products:v1";
