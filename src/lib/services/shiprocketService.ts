import "server-only";
import { createAdminClient } from "@/lib/supabase/admin";

const EIGHT_DAYS_MS = 8 * 24 * 60 * 60_000; // Rotate 48h before Shiprocket's 240h (10-day) token expiry

interface CachedShiprocketToken {
  token: string;
  mintedAtIso: string;
}

export async function getValidShiprocketToken(): Promise<string | null> {
  const email = process.env.SHIPROCKET_EMAIL;
  const password = process.env.SHIPROCKET_PASSWORD;
  if (!email || !password) return null;

  const admin = createAdminClient();
  const { data: cached } = await admin
    .from("site_content")
    .select("body")
    .eq("key", "internal_shiprocket_jwt_cache")
    .maybeSingle();

  if (cached?.body) {
    try {
      const parsed = JSON.parse(cached.body) as CachedShiprocketToken;
      const age = Date.now() - new Date(parsed.mintedAtIso).getTime();
      if (parsed.token && age >= 0 && age < EIGHT_DAYS_MS) {
        return parsed.token;
      }
    } catch {
      // Fall through to mint fresh token
    }
  }

  const res = await fetch(
    "https://apiv2.shiprocket.in/v1/external/auth/login",
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password }),
    }
  );
  if (!res.ok) return null;
  const data = (await res.json()) as { token?: string };
  if (!data.token) return null;

  await admin.from("site_content").upsert({
    key: "internal_shiprocket_jwt_cache",
    title: "Internal Shiprocket 8-Day Rotated JWT",
    body: JSON.stringify({
      token: data.token,
      mintedAtIso: new Date().toISOString(),
    }),
  });

  return data.token;
}

export async function checkDomesticPincodeServiceability(params: {
  pickupPincode?: string;
  deliveryPincode: string;
  weightKg: number;
}): Promise<{ serviceable: boolean; estimatedDays?: string }> {
  if (!/^[1-9][0-9]{5}$/.test(params.deliveryPincode)) {
    return { serviceable: false };
  }

  const token = await getValidShiprocketToken();
  if (!token) {
    // Graceful fallback when Shiprocket API user credentials are not yet provisioned
    return { serviceable: true, estimatedDays: "2–4 business days" };
  }

  const url = new URL(
    "https://apiv2.shiprocket.in/v1/external/courier/serviceability/"
  );
  url.searchParams.set("pickup_postcode", params.pickupPincode || "110019"); // Okhla Warehouse
  url.searchParams.set("delivery_postcode", params.deliveryPincode);
  url.searchParams.set("weight", String(Math.max(0.5, params.weightKg)));
  url.searchParams.set("cod", "0");

  const res = await fetch(url.toString(), {
    headers: { Authorization: `Bearer ${token}` },
  });
  if (!res.ok) return { serviceable: true, estimatedDays: "2–5 business days" };

  const json = (await res.json()) as {
    data?: { available_courier_companies?: Array<{ etd?: string }> };
  };
  const couriers = json.data?.available_courier_companies || [];
  return {
    serviceable: couriers.length > 0,
    estimatedDays: couriers[0]?.etd || "2–4 business days",
  };
}
