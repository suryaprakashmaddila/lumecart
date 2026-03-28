import { z } from "zod";

import { getCurrentUserContext } from "@/lib/auth";
import { hasSupabaseConfig } from "@/lib/env";

const adminOrderUpdateSchema = z.object({
  status: z.enum([
    "pending",
    "confirmed",
    "packed",
    "shipped",
    "delivered",
    "cancelled",
  ]),
});

export async function PATCH(
  request: Request,
  { params }: { params: { id: string } },
) {
  if (!hasSupabaseConfig()) {
    return Response.json(
      { error: "Supabase is not configured." },
      { status: 503 },
    );
  }

  try {
    const { supabase, user, profile } = await getCurrentUserContext();

    if (!user || !supabase) {
      return Response.json(
        { error: "Sign in to continue." },
        { status: 401 },
      );
    }

    if (profile?.role !== "admin") {
      return Response.json(
        { error: "Admin access required." },
        { status: 403 },
      );
    }

    const payload = adminOrderUpdateSchema.parse(await request.json());

    const { data, error } = await supabase
      .from("orders")
      .update({
        status: payload.status,
      })
      .eq("id", params.id)
      .select("*")
      .maybeSingle();

    if (error) {
      throw error;
    }

    return Response.json({ order: data });
  } catch (error) {
    return Response.json(
      {
        error:
          error instanceof Error
            ? error.message
            : "Unable to update the order.",
      },
      { status: 400 },
    );
  }
}
