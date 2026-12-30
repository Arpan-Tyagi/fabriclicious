"use server";

import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

export async function completeOnboarding(
  _prevState: { error?: string } | null,
  formData: FormData
) {
  const firstName = String(formData.get("firstName") || "").trim();
  const lastName = String(formData.get("lastName") || "").trim();
  const phone = String(formData.get("phone_formatted") || "").trim();

  if (!firstName || !lastName || !phone) {
    return { error: "Please fill out all fields." };
  }

  const supabase = await createClient();
  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    return { error: "Authentication failed. Please sign in again." };
  }

  const { error: updateError } = await supabase
    .from("profiles")
    .update({
      first_name: firstName,
      last_name: lastName,
      phone_number: phone,
    })
    .eq("id", user.id);

  if (updateError) {
    return { error: "Failed to update profile. Please try again." };
  }

  redirect("/fabrics");
}
