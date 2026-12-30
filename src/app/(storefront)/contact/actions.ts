"use server";

import { headers } from "next/headers";
import { z } from "zod";
import { createAdminClient } from "@/lib/supabase/admin";
import { checkRateLimit, extractClientIp } from "@/lib/security/rateLimit";

const ContactSchema = z.object({
  firstName: z.string().trim().min(1, "First name is required").max(80),
  lastName: z.string().trim().min(1, "Last name is required").max(80),
  email: z.string().trim().email("Enter a valid email address").max(160),
  location: z.string().trim().max(120).optional().default(""),
  message: z
    .string()
    .trim()
    .min(10, "Please share at least 10 characters describing your fabric need")
    .max(2000),
});

export interface ContactActionState {
  error?: string;
  success?: string;
}

export async function submitContactInquiryAction(
  _prev: ContactActionState | null,
  formData: FormData
): Promise<ContactActionState> {
  const hdrs = await headers();
  const ip = extractClientIp(hdrs);
  const rl = await checkRateLimit("contact_inquiry", ip);
  if (!rl.allowed) {
    return {
      error:
        "Too many inquiries submitted recently. Please wait 10 minutes or message us directly on WhatsApp (+91 98185 55220).",
    };
  }

  const parsed = ContactSchema.safeParse({
    firstName: formData.get("firstName"),
    lastName: formData.get("lastName"),
    email: formData.get("email"),
    location: formData.get("location") || "",
    message: formData.get("message"),
  });

  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message || "Invalid input." };
  }

  const admin = createAdminClient();
  const { error } = await admin.from("contact_inquiries").insert({
    first_name: parsed.data.firstName,
    last_name: parsed.data.lastName,
    email: parsed.data.email,
    location: parsed.data.location || null,
    message: parsed.data.message,
  });

  if (error) {
    return {
      error:
        "Could not record your message right now. Please WhatsApp our cutting desk at +91 98185 55220.",
    };
  }

  return {
    success:
      "Your inquiry has been logged with our Okhla cutting desk. Expect a reply within 1 business day.",
  };
}
