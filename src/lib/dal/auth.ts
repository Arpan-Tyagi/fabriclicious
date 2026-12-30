import "server-only";
import { createClient } from "@/lib/supabase/server";

export interface UserSession {
  id: string;
  email?: string;
  role: "admin" | "retail";
  customerCode?: string;
  fullName?: string;
  phone?: string;
  aal?: string;
}

export async function getOptionalSession(): Promise<UserSession | null> {
  try {
    const supabase = await createClient();
    const {
      data: { user },
      error,
    } = await supabase.auth.getUser();

    if (error || !user) {
      return null;
    }

    const appMetadataRole = (
      user.app_metadata as Record<string, unknown> | undefined
    )?.role;

    const [{ data: roleRecords }, { data: profile }, { data: aalData }] =
      await Promise.all([
        supabase.from("user_roles").select("role").eq("user_id", user.id),
        supabase
          .from("profiles")
          .select("full_name, phone, customer_code")
          .eq("id", user.id)
          .maybeSingle(),
        supabase.auth.mfa.getAuthenticatorAssuranceLevel(),
      ]);

    const hasLockedAdminRole =
      appMetadataRole === "admin" ||
      Boolean(roleRecords?.some((r) => r.role === "admin"));

    return {
      id: user.id,
      email: user.email,
      role: hasLockedAdminRole ? "admin" : "retail",
      customerCode:
        (profile as { customer_code?: string | null } | null)?.customer_code ||
        `FAB-2026-${user.id.slice(0, 6).toUpperCase()}`,
      fullName:
        (profile as { full_name?: string | null } | null)?.full_name ||
        undefined,
      phone:
        (profile as { phone?: string | null } | null)?.phone || undefined,
      aal: aalData?.currentLevel || "aal1",
    };
  } catch {
    return null;
  }
}

export async function verifySession(): Promise<UserSession> {
  const session = await getOptionalSession();
  if (!session) {
    throw new Error("UNAUTHORIZED: Authentication required");
  }
  return session;
}

export async function requireAdmin(): Promise<UserSession> {
  const session = await verifySession();
  if (session.role !== "admin") {
    throw new Error("FORBIDDEN: Administrator privilege required");
  }
  if (process.env.ADMIN_REQUIRE_MFA === "true" && session.aal !== "aal2") {
    throw new Error("FORBIDDEN: MFA Assurance Level aal2 required");
  }
  return session;
}

export async function requireCustomer(): Promise<UserSession> {
  return await verifySession();
}
