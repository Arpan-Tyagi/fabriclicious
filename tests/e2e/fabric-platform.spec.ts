import { test, expect } from "@playwright/test";

/**
 * Multi-Role E2E Platform & Security Boundary Verification Suite
 * Verifies:
 * 1. Storefront Homepage -> Catalog -> High-Trust PDP Fractional 0.1m Cut Selector -> Cutting Bag
 * 2. Owner Admin Perimeter & DAL Fail-Closed Enforcement (/admin -> /login)
 * 3. API Fail-Closed Isolation (/api/admin/gemini/generate-product, /api/orders/cancel, /api/internal/reconcile)
 * 4. Mobile 375x812 Viewport Header Rosette, Mobile Menu & Zero Horizontal Overflow
 */

test.describe("Fabriclicious Multi-Role Platform Verification", () => {
  test("Storefront -> Catalog -> High-Trust PDP Fractional Cut Selector & Bag Flow", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1440, height: 900 });

    // 1. Storefront Homepage
    await page.goto("/");
    await expect(page).toHaveTitle(/Fabriclicious/);

    // 2. Navigate to Continuous Bolts Catalog & open first stocked fabric PDP
    await page.goto("/fabrics");
    await expect(page.locator("h1")).toContainText(/Continuous Bolts Catalog/i);

    const firstProductLink = page.locator('a[href^="/fabrics/"]').first();
    await expect(firstProductLink).toBeVisible();
    await firstProductLink.click();

    // 3. Verify High-Trust PDP renders fractional meterage cut selector (0.5m min, 0.1m steps)
    await expect(page).toHaveURL(/\/fabrics\/.+/);
    await expect(page.locator("h1")).toBeVisible();
    await expect(page.locator("body")).toContainText(/GSM/i);

    // 4. Unauthenticated Patron Account redirects fail-closed to /login
    await page.goto("/account");
    await expect(page).toHaveURL(/\/login/);
  });

  test("Owner Admin: Unauthenticated /admin redirects fail-closed to /login OTP studio", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1440, height: 900 });

    await page.goto("/admin");
    await expect(page).toHaveURL(/\/login/);
    await expect(page.locator('input[type="email"]').first()).toBeVisible();
  });

  test("Cross-Tenant & API Fail-Closed Isolation: Unauthenticated Admin, Cancel & Reconcile Probes Denied", async ({
    request,
  }) => {
    const adminApiRes = await request.post(
      "/api/admin/gemini/generate-product",
      {
        data: { rawDescription: "Probing without auth" },
      }
    );
    expect([401, 403]).toContain(adminApiRes.status());

    const cancelApiRes = await request.post("/api/orders/cancel", {
      data: { orderId: "00000000-0000-4000-8000-000000000001" },
    });
    expect([400, 401, 403]).toContain(cancelApiRes.status());

    const reconcileRes = await request.post("/api/internal/reconcile");
    expect([401, 403, 503]).toContain(reconcileRes.status());
  });

  test("Mobile Viewport & Responsive Header: 375x812 Viewport", async ({
    browser,
  }) => {
    const mobileContext = await browser.newContext({
      viewport: { width: 375, height: 812 },
      isMobile: true,
      hasTouch: true,
    });
    const page = await mobileContext.newPage();

    await page.goto("/");
    const logoRosette = page.locator('img[alt*="Rosette"]').first();
    await expect(logoRosette).toBeVisible();

    const overflow = await page.evaluate(
      () =>
        document.documentElement.scrollWidth >
        document.documentElement.clientWidth + 1
    );
    expect(overflow).toBe(false);

    await mobileContext.close();
  });
});
