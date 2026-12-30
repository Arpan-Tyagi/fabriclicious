import { NextRequest, NextResponse } from "next/server";
import { ZodError } from "zod";
import { createCheckoutReservationAndOrder } from "@/lib/dal/orders";
import { checkRateLimit, extractClientIp } from "@/lib/security/rateLimit";

export async function POST(req: NextRequest) {
  try {
    const ip = extractClientIp(req.headers);
    const rl = await checkRateLimit("checkout_reserve", ip);
    if (!rl.allowed) {
      return NextResponse.json(
        {
          error:
            "Too many reservation attempts in a short window. Please wait one minute before reserving bolts again.",
        },
        { status: 429 }
      );
    }

    const body = await req.json();
    const result = await createCheckoutReservationAndOrder(body);
    return NextResponse.json(result, { status: 200 });
  } catch (err) {
    if (err instanceof ZodError) {
      const firstIssue = err.issues[0];
      return NextResponse.json(
        {
          error: firstIssue
            ? `${firstIssue.path.join(".")}: ${firstIssue.message}`
            : "Please check your checkout form fields.",
        },
        { status: 400 }
      );
    }
    const message =
      err instanceof Error ? err.message : "Unable to reserve fabric bolts.";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
