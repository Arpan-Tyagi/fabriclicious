import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { cancelCustomerOrderBeforeCut } from "@/lib/dal/orders";

const CancelSchema = z.object({
  orderId: z.string().uuid(),
});

export async function POST(req: NextRequest) {
  try {
    const parsed = CancelSchema.parse(await req.json());
    const result = await cancelCustomerOrderBeforeCut(parsed.orderId);
    return NextResponse.json(result, { status: 200 });
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Order cancellation failed.";
    const status = /unauthorized|sign in/i.test(message) ? 401 : 400;
    return NextResponse.json({ error: message }, { status });
  }
}
