import { z } from "zod";

import { hasSupabaseConfig } from "@/lib/env";
import { createServerSupabaseClient } from "@/lib/supabase/server";

const wishlistCreateSchema = z.object({
  productId: z.string().min(1),
  productHandle: z.string().min(1),
  title: z.string().min(1),
  imageUrl: z.string().min(1),
  price: z.number(),
  currencyCode: z.string().min(3),
});

const wishlistDeleteSchema = z.object({
  productHandle: z.string().min(1),
});

async function getAuthenticatedSupabaseClient() {
  if (!hasSupabaseConfig()) {
    return {
      error: Response.json(
        { error: "Add your Supabase credentials to enable wishlist storage." },
        { status: 503 },
      ),
    };
  }

  const supabase = createServerSupabaseClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return {
      error: Response.json(
        { error: "Sign in to save products to your wishlist." },
        { status: 401 },
      ),
    };
  }

  return {
    supabase,
    user,
  };
}

export async function POST(request: Request) {
  const authContext = await getAuthenticatedSupabaseClient();

  if ("error" in authContext) {
    return authContext.error;
  }

  try {
    const payload = wishlistCreateSchema.parse(await request.json());

    const { error } = await authContext.supabase.from("wishlist").upsert(
      {
        user_id: authContext.user.id,
        product_id: payload.productId,
        product_handle: payload.productHandle,
        title: payload.title,
        image_url: payload.imageUrl,
        price: payload.price,
        currency_code: payload.currencyCode,
      },
      {
        onConflict: "user_id,product_handle",
      },
    );

    if (error) {
      throw error;
    }

    return Response.json({ ok: true });
  } catch (error) {
    return Response.json(
      {
        error:
          error instanceof Error
            ? error.message
            : "Unable to add the item to your wishlist.",
      },
      { status: 400 },
    );
  }
}

export async function DELETE(request: Request) {
  const authContext = await getAuthenticatedSupabaseClient();

  if ("error" in authContext) {
    return authContext.error;
  }

  try {
    const payload = wishlistDeleteSchema.parse(await request.json());

    const { error } = await authContext.supabase
      .from("wishlist")
      .delete()
      .eq("user_id", authContext.user.id)
      .eq("product_handle", payload.productHandle);

    if (error) {
      throw error;
    }

    return Response.json({ ok: true });
  } catch (error) {
    return Response.json(
      {
        error:
          error instanceof Error
            ? error.message
            : "Unable to remove the item from your wishlist.",
      },
      { status: 400 },
    );
  }
}
