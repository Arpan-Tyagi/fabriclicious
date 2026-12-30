"use server";

import { headers } from "next/headers";
import { z } from "zod";
import { createAdminClient } from "@/lib/supabase/admin";
import { checkRateLimit, extractClientIp } from "@/lib/security/rateLimit";

const NewsletterSchema = z.object({
  email: z
    .string()
    .trim()
    .email("Enter a valid email address")
    .max(160)
    .transform((v) => v.toLowerCase()),
});

export interface NewsletterActionState {
  error?: string;
  success?: string;
}

export async function subscribeNewsletterAction(
  _prev: NewsletterActionState | null,
  formData: FormData
): Promise<NewsletterActionState> {
  const hdrs = await headers();
  const ip = extractClientIp(hdrs);
  const rl = await checkRateLimit("newsletter", ip);
  if (!rl.allowed) {
    return {
      error: "Too many attempts. Please try again in a few minutes.",
    };
  }

  const parsed = NewsletterSchema.safeParse({
    email: formData.get("email"),
  });

  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message || "Enter a valid email." };
  }

  const admin = createAdminClient();
  const { error } = await admin.from("newsletter_subscribers").upsert(
    {
      email: parsed.data.email,
      source: "storefront_footer",
      consent_granted: true,
    },
    { onConflict: "email" }
  );

  if (error) {
    return {
      error: "Unable to subscribe right now. Please try again shortly.",
    };
  }

  return {
    success: "Subscribed for fresh bolt releases and remnant drops.",
  };
}
