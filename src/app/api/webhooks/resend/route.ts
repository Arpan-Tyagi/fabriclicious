import { NextRequest, NextResponse } from "next/server";
import { Webhook } from "svix";
import { createAdminClient } from "@/lib/supabase/admin";

/**
 * Resend Delivery, Hard-Bounce & Complaint Webhook (/api/webhooks/resend)
 * Verifies raw body with Svix cryptographic headers and suppresses bounced addresses.
 */
export async function POST(req: NextRequest) {
  const secret = process.env.RESEND_WEBHOOK_SECRET;
  const rawBody = await req.text();

  let event: {
    type?: string;
    data?: { to?: string[] | string; bounce?: { message?: string } };
  };

  if (secret) {
    const svixId = req.headers.get("svix-id") || "";
    const svixTimestamp = req.headers.get("svix-timestamp") || "";
    const svixSignature = req.headers.get("svix-signature") || "";

    try {
      const wh = new Webhook(secret);
      event = wh.verify(rawBody, {
        "svix-id": svixId,
        "svix-timestamp": svixTimestamp,
        "svix-signature": svixSignature,
      }) as unknown as typeof event;
    } catch {
      return NextResponse.json(
        { error: "Invalid Svix signature" },
        { status: 401 }
      );
    }
  } else {
    return NextResponse.json(
      { error: "RESEND_WEBHOOK_SECRET not configured" },
      { status: 503 }
    );
  }

  if (
    event.type === "email.bounced" ||
    event.type === "email.complained"
  ) {
    const admin = createAdminClient();
    const recipients = Array.isArray(event.data?.to)
      ? event.data.to
      : event.data?.to
        ? [event.data.to]
        : [];

    for (const addr of recipients) {
      const clean = addr.trim().toLowerCase();
      if (!clean) continue;
      await admin.from("email_suppressions").upsert({
        email: clean,
        reason: event.type,
        raw_event: event as Record<string, unknown>,
      });
    }
  }

  return NextResponse.json({ received: true }, { status: 200 });
}
