const SENSITIVE_KEYS = [
  "customer_phone",
  "phone",
  "phone_number",
  "shipping_address",
  "billing_address",
  "address",
  "email",
  "customer_email",
  "gstin",
  "buyer_gstin",
  "x-razorpay-signature",
  "x-hub-signature-256",
  "authorization",
  "cookie",
  "set-cookie",
];

export function scrubPiiPayload(input: unknown, depth = 0): unknown {
  if (depth > 5 || input === null || input === undefined) return input;
  if (Array.isArray(input)) {
    return input.map((item) => scrubPiiPayload(item, depth + 1));
  }
  if (typeof input === "object") {
    const out: Record<string, unknown> = {};
    for (const [k, v] of Object.entries(input as Record<string, unknown>)) {
      const lower = k.toLowerCase();
      if (SENSITIVE_KEYS.some((sk) => lower.includes(sk))) {
        out[k] = "[REDACTED_PII]";
      } else {
        out[k] = scrubPiiPayload(v, depth + 1);
      }
    }
    return out;
  }
  return input;
}

export async function register() {
  // Cloudflare Workers observability & structured PII-scrubbed telemetry hook active
}

export async function onRequestError(
  err: unknown,
  request: {
    path: string;
    method: string;
    headers: Record<string, string | string[] | undefined>;
  },
  context: {
    routerKind: string;
    routePath: string;
    routeType: string;
  }
) {
  const safeHeaders = scrubPiiPayload(request.headers);
  const message = err instanceof Error ? err.message : String(err);

  console.error(
    JSON.stringify({
      level: "error",
      event: "next_request_error",
      routePath: context.routePath,
      routeType: context.routeType,
      method: request.method,
      path: request.path,
      headers: safeHeaders,
      message,
    })
  );
}
