import { z } from "zod";

import { createCheckoutUrl } from "@/lib/shopify/client";

const checkoutPayloadSchema = z.object({
  merchandiseId: z.string().min(1),
});

export async function POST(request: Request) {
  try {
    const payload = checkoutPayloadSchema.parse(await request.json());
    const checkoutUrl = await createCheckoutUrl(payload.merchandiseId);

    return Response.json({ checkoutUrl });
  } catch (error) {
    return Response.json(
      {
        error:
          error instanceof Error
            ? error.message
            : "Checkout is unavailable right now.",
      },
      { status: 400 },
    );
  }
}
