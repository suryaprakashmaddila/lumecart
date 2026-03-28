import type { Database } from "@/lib/supabase/database.types";

export type OrderStatus = Database["public"]["Enums"]["order_status"];
export type UserRole = Database["public"]["Enums"]["user_role"];
export type OrderRow = Database["public"]["Tables"]["orders"]["Row"];
export type UserProfile = Database["public"]["Tables"]["users"]["Row"];
export type WishlistRow = Database["public"]["Tables"]["wishlist"]["Row"];

export interface ProductImage {
  url: string;
  altText: string | null;
  width: number | null;
  height: number | null;
}

export interface ProductVariant {
  id: string;
  title: string;
  availableForSale: boolean;
  price: number;
  compareAtPrice: number | null;
  currencyCode: string;
}

export interface ShopifyProduct {
  id: string;
  handle: string;
  title: string;
  description: string;
  vendor: string;
  productType: string;
  tags: string[];
  availableForSale: boolean;
  featuredImage: ProductImage;
  images: ProductImage[];
  variants: ProductVariant[];
  price: number;
  compareAtPrice: number | null;
  currencyCode: string;
  rating: number;
  onlineStoreUrl: string | null;
}

export interface LiveNotification {
  id: string;
  actor: string;
  city: string;
  type: "purchase" | "wishlist" | "tracking";
  productTitle: string;
  productHandle: string;
  imageUrl: string;
  timestamp: string;
}

export interface WishlistSnapshot {
  productId: string;
  productHandle: string;
  title: string;
  imageUrl: string;
  price: number;
  currencyCode: string;
}

export interface AdminMetrics {
  totalRevenue: number;
  totalOrders: number;
  averageOrderValue: number;
  pendingReview: number;
  memberCount: number;
  adminCount: number;
  wishlistItems: number;
}

export interface AdminOrderRecord {
  id: string;
  shopifyOrderId: string | null;
  customerId: string;
  customerName: string | null;
  customerEmail: string;
  status: OrderStatus;
  subtotalAmount: number;
  currencyCode: string;
  trackingNumber: string | null;
  trackingUrl: string | null;
  estimatedDelivery: string | null;
  createdAt: string;
  updatedAt: string;
  itemCount: number;
  shippingCity: string | null;
  riskLevel: "low" | "medium" | "high";
}

export interface AdminUserRecord {
  id: string;
  fullName: string | null;
  email: string;
  role: UserRole;
  defaultShippingCity: string | null;
  favoriteTags: string[];
  createdAt: string;
  updatedAt: string;
  orderCount: number;
  wishlistCount: number;
  totalSpend: number;
  lastOrderAt: string | null;
}

export interface AdminWishlistInsight {
  productHandle: string;
  title: string;
  imageUrl: string;
  saves: number;
  price: number;
  currencyCode: string;
}
