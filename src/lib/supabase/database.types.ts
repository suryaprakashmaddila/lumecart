export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[];

export interface Database {
  public: {
    Tables: {
      orders: {
        Row: {
          created_at: string;
          currency_code: string;
          estimated_delivery: string | null;
          id: string;
          line_items: Json;
          shipping_address: Json | null;
          shopify_order_id: string | null;
          status: Database["public"]["Enums"]["order_status"];
          subtotal_amount: number;
          tracking_number: string | null;
          tracking_url: string | null;
          updated_at: string;
          user_id: string;
        };
        Insert: {
          created_at?: string;
          currency_code?: string;
          estimated_delivery?: string | null;
          id?: string;
          line_items?: Json;
          shipping_address?: Json | null;
          shopify_order_id?: string | null;
          status?: Database["public"]["Enums"]["order_status"];
          subtotal_amount: number;
          tracking_number?: string | null;
          tracking_url?: string | null;
          updated_at?: string;
          user_id: string;
        };
        Update: {
          created_at?: string;
          currency_code?: string;
          estimated_delivery?: string | null;
          id?: string;
          line_items?: Json;
          shipping_address?: Json | null;
          shopify_order_id?: string | null;
          status?: Database["public"]["Enums"]["order_status"];
          subtotal_amount?: number;
          tracking_number?: string | null;
          tracking_url?: string | null;
          updated_at?: string;
          user_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: "orders_user_id_fkey";
            columns: ["user_id"];
            isOneToOne: false;
            referencedRelation: "users";
            referencedColumns: ["id"];
          },
        ];
      };
      users: {
        Row: {
          avatar_url: string | null;
          created_at: string;
          default_shipping_city: string | null;
          email: string;
          favorite_tags: string[] | null;
          full_name: string | null;
          id: string;
          role: Database["public"]["Enums"]["user_role"];
          updated_at: string;
        };
        Insert: {
          avatar_url?: string | null;
          created_at?: string;
          default_shipping_city?: string | null;
          email: string;
          favorite_tags?: string[] | null;
          full_name?: string | null;
          id: string;
          role?: Database["public"]["Enums"]["user_role"];
          updated_at?: string;
        };
        Update: {
          avatar_url?: string | null;
          created_at?: string;
          default_shipping_city?: string | null;
          email?: string;
          favorite_tags?: string[] | null;
          full_name?: string | null;
          id?: string;
          role?: Database["public"]["Enums"]["user_role"];
          updated_at?: string;
        };
        Relationships: [];
      };
      wishlist: {
        Row: {
          created_at: string;
          currency_code: string;
          id: number;
          image_url: string;
          price: number;
          product_handle: string;
          product_id: string;
          title: string;
          user_id: string;
        };
        Insert: {
          created_at?: string;
          currency_code?: string;
          id?: number;
          image_url: string;
          price: number;
          product_handle: string;
          product_id: string;
          title: string;
          user_id: string;
        };
        Update: {
          created_at?: string;
          currency_code?: string;
          id?: number;
          image_url?: string;
          price?: number;
          product_handle?: string;
          product_id?: string;
          title?: string;
          user_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: "wishlist_user_id_fkey";
            columns: ["user_id"];
            isOneToOne: false;
            referencedRelation: "users";
            referencedColumns: ["id"];
          },
        ];
      };
    };
    Views: Record<string, never>;
    Functions: Record<string, never>;
    Enums: {
      order_status:
        | "pending"
        | "confirmed"
        | "packed"
        | "shipped"
        | "delivered"
        | "cancelled";
      user_role: "member" | "admin";
    };
    CompositeTypes: Record<string, never>;
  };
}
