import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { authorizeCommitAndCaptureOrder } from "@/lib/dal/orders";
import { drainPendingNotificationOutbox } from "@/lib/services/OmnichannelDispatcher";
import { checkRateLimit, extractClientIp } from "@/lib/security/rateLimit";

const VerifySchema = z.object({
  orderId: z.string().uuid(),
  razorpayOrderId: z.string().min(4),
  razorpayPaymentId: z.string().min(4),
  razorpaySignature: z.string().default(""),
});

export async function POST(req: NextRequest) {
  const ip = extractClientIp(req.headers);
  const rl = await checkRateLimit("checkout_reserve", `verify:${ip}`);
  if (!rl.allowed) {
    return NextResponse.json(
      { error: "Too many verification attempts. Please wait 1 minute." },
      { status: 429 }
    );
  }

  try {
    const parsed = VerifySchema.parse(await req.json());
    const committed = await authorizeCommitAndCaptureOrder(parsed);

    // Drain transactional email outbox within the Worker turn (bounded so response stays snappy)
    await Promise.race([
      drainPendingNotificationOutbox(3),
      new Promise((resolve) => setTimeout(resolve, 1500)),
    ]).catch(() => {});

    return NextResponse.json(committed, { status: 200 });
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Payment verification failed.";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
