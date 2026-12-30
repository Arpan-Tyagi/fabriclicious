"use server";

import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { checkRateLimit, extractClientIp } from "@/lib/security/rateLimit";

export interface AuthActionState {
  error?: string;
  success?: string;
}

export async function authFormAction(
  _prevState: AuthActionState | null,
  formData: FormData
): Promise<AuthActionState> {
  const mode = String(formData.get("mode") || "signin");
  const email = String(formData.get("email") || "").trim().toLowerCase();
  const password = String(formData.get("password") || "");
  const fullName = String(formData.get("fullName") || "").trim();
  const phone = String(formData.get("phone") || "").trim();
  const redirectTo = String(formData.get("redirectTo") || "/account");

  if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return { error: "Please enter a valid email address." };
  }

  const hdrs = await headers();
  const ip = extractClientIp(hdrs);
  const rl = await checkRateLimit("auth_magic_link", `${ip}:${email}`);
  if (!rl.allowed) {
    return {
      error:
        "Too many authentication attempts. Please wait 10 minutes before trying again.",
    };
  }

  const supabase = await createClient();
  const safeRedirect = redirectTo.startsWith("/") ? redirectTo : "/account";

  if (mode === "magic") {
    const { error } = await supabase.auth.signInWithOtp({
      email,
      options: {
        emailRedirectTo: `https://www.fabriclicious.com${safeRedirect}`,
      },
    });
    if (error) return { error: error.message };
    return {
      success:
        "Single-use sign-in link sent. Check your inbox (and spam folder) within 10 minutes.",
    };
  }

  if (mode === "reset") {
    const { error } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: "https://www.fabriclicious.com/login?mode=signin",
    });
    if (error) return { error: error.message };
    return {
      success:
        "Password reset instructions sent if an account exists for that email address.",
    };
  }

  if (mode === "signup") {
    if (password.length < 8) {
      return { error: "Password must be at least 8 characters long." };
    }
    if (fullName.length < 2) {
      return { error: "Please enter your full name." };
    }

    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: {
          full_name: fullName,
          phone,
        },
      },
    });
    if (error) return { error: error.message };

    if (data.user && data.session) {
      await supabase
        .from("profiles")
        .upsert({
          id: data.user.id,
          full_name: fullName,
          phone: phone || null,
        });
      redirect(safeRedirect);
    }

    return {
      success:
        "Account created. Please click the verification link sent to your email to activate access.",
    };
  }

  // Default: Sign In with password
  if (!password) {
    return { error: "Please enter your password." };
  }

  const { error } = await supabase.auth.signInWithPassword({
    email,
    password,
  });

  if (error) {
    return { error: "Invalid email or password. Use Magic Link or Reset Password if needed." };
  }

  redirect(safeRedirect);
}

export async function signOutAction() {
  const supabase = await createClient();
  await supabase.auth.signOut();
  redirect("/login");
}
