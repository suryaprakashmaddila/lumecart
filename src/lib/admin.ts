import "server-only";

import type {
  AdminMetrics,
  AdminOrderRecord,
  AdminUserRecord,
  AdminWishlistInsight,
  OrderRow,
  UserProfile,
  WishlistRow,
} from "@/lib/types";
import { requireAdminContext } from "@/lib/auth";
import type { Json } from "@/lib/supabase/database.types";

type JsonRecord = { [key: string]: Json | undefined };

function isJsonObject(value: Json | undefined): value is JsonRecord {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function parseLineItems(lineItems: OrderRow["line_items"]) {
  return Array.isArray(lineItems) ? lineItems : [];
}

function getShippingCity(shippingAddress: OrderRow["shipping_address"]) {
  if (!isJsonObject(shippingAddress)) {
    return null;
  }

  const city = shippingAddress.city;
  return typeof city === "string" ? city : null;
}

function getRiskLevel(order: OrderRow, itemCount: number): AdminOrderRecord["riskLevel"] {
  const orderAge = Date.now() - new Date(order.created_at).getTime();
  const daysOpen = orderAge / (1000 * 60 * 60 * 24);

  if (order.subtotal_amount >= 250 || (order.status === "pending" && daysOpen >= 2)) {
    return "high";
  }

  if (
    order.subtotal_amount >= 150 ||
    itemCount >= 3 ||
    (order.status === "confirmed" && !order.tracking_number)
  ) {
    return "medium";
  }

  return "low";
}

function buildMetrics(
  users: UserProfile[],
  orders: OrderRow[],
  wishlist: WishlistRow[],
): AdminMetrics {
  const totalRevenue = orders.reduce((sum, order) => sum + order.subtotal_amount, 0);
  const totalOrders = orders.length;

  return {
    totalRevenue,
    totalOrders,
    averageOrderValue: totalOrders > 0 ? totalRevenue / totalOrders : 0,
    pendingReview: orders.filter(
      (order) => order.status === "pending" || order.status === "confirmed",
    ).length,
    memberCount: users.filter((user) => user.role === "member").length,
    adminCount: users.filter((user) => user.role === "admin").length,
    wishlistItems: wishlist.length,
  };
}

function buildAdminOrders(users: UserProfile[], orders: OrderRow[]) {
  const userMap = new Map(users.map((user) => [user.id, user]));

  return orders.map<AdminOrderRecord>((order) => {
    const customer = userMap.get(order.user_id);
    const lineItems = parseLineItems(order.line_items);
    const itemCount = lineItems.reduce<number>((sum, item) => {
      if (!isJsonObject(item)) {
        return sum;
      }

      const quantity = typeof item.quantity === "number" ? item.quantity : Number(item.quantity ?? 1);
      return sum + (Number.isFinite(quantity) ? quantity : 1);
    }, 0);

    return {
      id: order.id,
      shopifyOrderId: order.shopify_order_id,
      customerId: order.user_id,
      customerName: customer?.full_name ?? null,
      customerEmail: customer?.email ?? "Unknown customer",
      status: order.status,
      subtotalAmount: order.subtotal_amount,
      currencyCode: order.currency_code,
      trackingNumber: order.tracking_number,
      trackingUrl: order.tracking_url,
      estimatedDelivery: order.estimated_delivery,
      createdAt: order.created_at,
      updatedAt: order.updated_at,
      itemCount,
      shippingCity: getShippingCity(order.shipping_address),
      riskLevel: getRiskLevel(order, itemCount),
    };
  });
}

function buildAdminUsers(
  users: UserProfile[],
  orders: OrderRow[],
  wishlist: WishlistRow[],
) {
  return users.map<AdminUserRecord>((user) => {
    const userOrders = orders.filter((order) => order.user_id === user.id);
    const userWishlist = wishlist.filter((item) => item.user_id === user.id);
    const latestOrder = [...userOrders].sort(
      (left, right) =>
        new Date(right.created_at).getTime() - new Date(left.created_at).getTime(),
    )[0];

    return {
      id: user.id,
      fullName: user.full_name,
      email: user.email,
      role: user.role,
      defaultShippingCity: user.default_shipping_city,
      favoriteTags: user.favorite_tags ?? [],
      createdAt: user.created_at,
      updatedAt: user.updated_at,
      orderCount: userOrders.length,
      wishlistCount: userWishlist.length,
      totalSpend: userOrders.reduce((sum, order) => sum + order.subtotal_amount, 0),
      lastOrderAt: latestOrder?.created_at ?? null,
    };
  });
}

function buildWishlistInsights(wishlist: WishlistRow[]) {
  const itemMap = new Map<string, AdminWishlistInsight>();

  wishlist.forEach((item) => {
    const existing = itemMap.get(item.product_handle);
    if (existing) {
      existing.saves += 1;
      return;
    }

    itemMap.set(item.product_handle, {
      productHandle: item.product_handle,
      title: item.title,
      imageUrl: item.image_url,
      saves: 1,
      price: item.price,
      currencyCode: item.currency_code,
    });
  });

  return Array.from(itemMap.values()).sort((left, right) => right.saves - left.saves);
}

export async function getAdminDashboardData() {
  const { supabase, profile } = await requireAdminContext();

  const [usersResult, ordersResult, wishlistResult] = await Promise.all([
    supabase.from("users").select("*").order("created_at", { ascending: false }),
    supabase.from("orders").select("*").order("created_at", { ascending: false }),
    supabase.from("wishlist").select("*").order("created_at", { ascending: false }),
  ]);

  const users = usersResult.data ?? [];
  const orders = ordersResult.data ?? [];
  const wishlist = wishlistResult.data ?? [];

  return {
    adminProfile: profile,
    metrics: buildMetrics(users, orders, wishlist),
    orders: buildAdminOrders(users, orders),
    users: buildAdminUsers(users, orders, wishlist),
    wishlistInsights: buildWishlistInsights(wishlist),
  };
}
