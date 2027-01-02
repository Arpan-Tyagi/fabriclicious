import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import { env, getSupabasePublishableKey } from "./env";

function buildCspHeader(
  nonce: string,
  supabaseOrigin: string,
  isLoopbackHttp: boolean
): string {
  const isDev = process.env.NODE_ENV === "development";
  const supabaseWsHost = (() => {
    try {
      return `wss://${new URL(supabaseOrigin).host}`;
    } catch {
      return "wss://*.supabase.co";
    }
  })();

  const directives = [
    `default-src 'self'`,
    `script-src 'self' 'nonce-${nonce}' 'strict-dynamic' https://checkout.razorpay.com https://www.googletagmanager.com${isDev ? " 'unsafe-eval'" : ""}`,
    `style-src 'self' 'unsafe-inline'`,
    `img-src 'self' blob: data: ${supabaseOrigin} https://*.supabase.co https://images.unsplash.com https://www.googletagmanager.com https://*.google-analytics.com https://*.google.co.in https://cdn.razorpay.com`,
    `font-src 'self' data:`,
    `connect-src 'self' ${supabaseOrigin} https://*.supabase.co ${supabaseWsHost} https://api.razorpay.com https://lumberjack.razorpay.com https://www.googletagmanager.com https://*.google-analytics.com https://*.analytics.google.com https://stats.g.doubleclick.net https://*.google.com https://*.ingest.sentry.io`,
    `frame-src 'self' https://api.razorpay.com https://checkout.razorpay.com https://www.googletagmanager.com`,
    `media-src 'self' blob: ${supabaseOrigin} https://*.supabase.co`,
    `object-src 'none'`,
    `base-uri 'self'`,
    `form-action 'self'`,
    `frame-ancestors 'none'`,
    ...(isDev || isLoopbackHttp ? [] : [`upgrade-insecure-requests`]),
  ];

  return directives.join("; ");
}

function applySecurityHeaders(
  response: NextResponse,
  cspHeader: string,
  noindex: boolean
): void {
  response.headers.set("Content-Security-Policy", cspHeader);
  response.headers.set(
    "Strict-Transport-Security",
    "max-age=63072000; includeSubDomains; preload"
  );
  response.headers.set("X-Content-Type-Options", "nosniff");
  response.headers.set("X-Frame-Options", "DENY");
  response.headers.set("Referrer-Policy", "strict-origin-when-cross-origin");
  response.headers.set(
    "Permissions-Policy",
    "camera=(), microphone=(), geolocation=()"
  );
  if (noindex) {
    response.headers.set("X-Robots-Tag", "noindex, nofollow");
  }
}

export async function proxy(request: NextRequest) {
  const nonceBytes = new Uint8Array(16);
  crypto.getRandomValues(nonceBytes);
  const nonce = Buffer.from(nonceBytes).toString("base64");

  const supabaseUrl =
    env.NEXT_PUBLIC_SUPABASE_URL || "https://nhmarliyovmucuqryceg.supabase.co";
  const supabaseOrigin = (() => {
    try {
      return new URL(supabaseUrl).origin;
    } catch {
      return "https://nhmarliyovmucuqryceg.supabase.co";
    }
  })();

  const isLoopbackHttp =
    request.nextUrl.protocol === "http:" &&
    (request.nextUrl.hostname === "127.0.0.1" ||
      request.nextUrl.hostname === "localhost");
  const cspHeader = buildCspHeader(nonce, supabaseOrigin, isLoopbackHttp);
  const pathname = request.nextUrl.pathname;
  const isAdminRoute = pathname.startsWith("/admin");
  const isAccountRoute = pathname.startsWith("/account");
  const isPrivateRoute =
    isAdminRoute ||
    isAccountRoute ||
    pathname.startsWith("/checkout") ||
    pathname.startsWith("/login") ||
    pathname.startsWith("/onboarding");

  const requestHeaders = new Headers(request.headers);
  requestHeaders.set("x-nonce", nonce);
  requestHeaders.set("Content-Security-Policy", cspHeader);

  let response = NextResponse.next({
    request: { headers: requestHeaders },
  });
  applySecurityHeaders(response, cspHeader, isPrivateRoute);

  // Fast-path: anonymous public storefront routes skip external Supabase network calls
  if (!isAdminRoute && !isAccountRoute) {
    return response;
  }

  const supabaseKey = getSupabasePublishableKey();
  const supabase = createServerClient(supabaseUrl, supabaseKey, {
    cookies: {
      getAll() {
        return request.cookies.getAll();
      },
      setAll(cookiesToSet) {
        cookiesToSet.forEach(({ name, value }) =>
          request.cookies.set(name, value)
        );
        response = NextResponse.next({
          request: { headers: requestHeaders },
        });
        applySecurityHeaders(response, cspHeader, isPrivateRoute);
        cookiesToSet.forEach(({ name, value, options }) =>
          response.cookies.set(name, value, options)
        );
      },
    },
  });

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (isAdminRoute) {
    if (!user) {
      const redirectResp = NextResponse.redirect(
        new URL("/login?redirect=/admin", request.url)
      );
      applySecurityHeaders(redirectResp, cspHeader, true);
      return redirectResp;
    }

    const appRole = (user.app_metadata as Record<string, unknown> | undefined)
      ?.role;
    let isAdmin = appRole === "admin";

    if (!isAdmin) {
      const { data: roleRows } = await supabase
        .from("user_roles")
        .select("role")
        .eq("user_id", user.id);
      isAdmin = Boolean(roleRows?.some((r) => r.role === "admin"));
    }

    if (!isAdmin) {
      const redirectResp = NextResponse.redirect(new URL("/", request.url));
      applySecurityHeaders(redirectResp, cspHeader, true);
      return redirectResp;
    }

    // Enforce MFA Assurance Level aal2 when enrolled or explicitly mandated
    const { data: aal } =
      await supabase.auth.mfa.getAuthenticatorAssuranceLevel();
    const mfaRequired =
      process.env.ADMIN_REQUIRE_MFA === "true" || aal?.nextLevel === "aal2";
    if (mfaRequired && aal?.currentLevel !== "aal2") {
      const mfaResp = NextResponse.redirect(
        new URL("/login?redirect=/admin&mfa=required", request.url)
      );
      applySecurityHeaders(mfaResp, cspHeader, true);
      return mfaResp;
    }
  }

  if (isAccountRoute && !user) {
    const redirectResp = NextResponse.redirect(
      new URL("/login?redirect=/account", request.url)
    );
    applySecurityHeaders(redirectResp, cspHeader, true);
    return redirectResp;
  }

  return response;
}

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon\\.ico|favicon-32x32\\.png|apple-touch-icon\\.png|icon-512\\.png|images/|videos/|api/webhooks/|robots\\.txt|sitemap\\.xml).*)",
  ],
};
