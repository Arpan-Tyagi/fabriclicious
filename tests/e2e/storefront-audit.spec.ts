import { expect, test } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

const VIEWPORTS = [
  { name: "mobile-375", width: 375, height: 812 },
  { name: "mobile-430", width: 430, height: 932 },
  { name: "tablet-768", width: 768, height: 1024 },
  { name: "desktop-1440", width: 1440, height: 900 },
];

test.describe("Fabriclicious Storefront — Perimeter, WCAG 2.2 AA, Catalog & Checkout Gates", () => {
  test("enforces CSP nonce, HSTS, zero raw GTM iframe leak, and fail-closed /admin gate", async ({
    request,
    page,
  }) => {
    const homeRes = await request.get("/");
    expect(homeRes.status()).toBe(200);
    const csp = homeRes.headers()["content-security-policy"] || "";
    expect(csp).toContain("nonce-");
    expect(csp).toContain("'strict-dynamic'");
    expect(homeRes.headers()["strict-transport-security"]).toContain("max-age=");
    expect(homeRes.headers()["x-frame-options"]).toBe("DENY");
    expect(homeRes.headers()["x-content-type-options"]).toBe("nosniff");

    const adminRes = await request.get("/admin", { maxRedirects: 0 });
    expect([302, 303, 307, 308]).toContain(adminRes.status());
    expect(adminRes.headers()["location"]).toContain("/login");
    expect(adminRes.headers()["x-robots-tag"]).toContain("noindex");

    await page.goto("/");
    const visibleBodyText = await page.locator("body").innerText();
    expect(visibleBodyText).not.toContain("googletagmanager.com/ns.html");
    expect(visibleBodyText).not.toContain("English Harris Tweed");
    expect(visibleBodyText).not.toContain("Panarch Digital");
  });

  for (const vp of VIEWPORTS) {
    test(`zero horizontal overflow & zero critical/serious WCAG 2.2 AA Axe violations on Home at ${vp.name}`, async ({
      page,
    }) => {
      await page.setViewportSize({ width: vp.width, height: vp.height });
      await page.goto("/");

      const hasHorizontalOverflow = await page.evaluate(
        () =>
          document.documentElement.scrollWidth >
          document.documentElement.clientWidth + 1
      );
      expect(hasHorizontalOverflow).toBe(false);

      const accessibilityScanResults = await new AxeBuilder({ page })
        .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"])
        .analyze();

      const blockingViolations = accessibilityScanResults.violations.filter(
        (v) => v.impact === "critical" || v.impact === "serious"
      );
      expect(blockingViolations).toEqual([]);
    });
  }

  test("renders all 11 fabric categories first on Home, dedicated category pages, stocked catalog, ₹149/₹599 swatches, remnants, contact & checkout", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1440, height: 900 });

    // Verify Home showcases all 11 dedicated fabric categories FIRST right below Hero
    await page.goto("/");
    await expect(
      page.getByRole("heading", { name: "Our Range of Fabrics" })
    ).toBeVisible();
    for (const slug of [
      "linen",
      "cotton",
      "viscose",
      "flannel",
      "corduroy",
      "twill",
      "suede",
      "velvet",
      "wool",
      "fleece",
      "tweed",
    ]) {
      await expect(
        page.locator(`#fabric-categories a[href="/category/${slug}"]`).first()
      ).toBeVisible();
    }

    // Verify dedicated category pages (including /category/linen and /category/fleece) return 200 with stocked bolts
    const linenCatRes = await page.goto("/category/linen");
    expect(linenCatRes?.status()).toBe(200);
    await expect(page.locator("h1")).toContainText("Pure Flax Linen");

    const fleeceCatRes = await page.goto("/category/fleece");
    expect(fleeceCatRes?.status()).toBe(200);
    await expect(page.locator("h1")).toContainText("Felted & Boiled Wool Knit");

    await page.goto("/fabrics");
    await expect(page.locator("h1")).toContainText("Continuous Bolts Catalog");
    // Must list our 35 seeded active bolts across all 11 categories
    await expect(
      page.getByText(/of 35 certified single-bolt cloths/i)
    ).toBeVisible();

    // Toggle currency to $ USD and length unit to yd
    await page.getByRole("button", { name: "$ USD" }).click();
    await page.getByRole("button", { name: "yd", exact: true }).click();
    await expect(page.locator("body")).toContainText("/ yd");
    await expect(page.locator("body")).toContainText("$");

    // Reset back to ₹ INR and m
    await page.getByRole("button", { name: "₹ INR" }).click();
    await page.getByRole("button", { name: "m", exact: true }).click();

    // Swatches route shows ₹149 / ₹599 and zero Harris Tweed
    const swatchesRes = await page.goto("/swatches");
    expect(swatchesRes?.status()).toBe(200);
    await expect(page.locator("body")).toContainText("149");
    await expect(page.locator("body")).toContainText("599");
    expect(await page.locator("body").innerText()).not.toContain("Harris Tweed");

    // Remnants route returns 200
    const remnantsRes = await page.goto("/remnants");
    expect(remnantsRes?.status()).toBe(200);

    // Contact route returns 200 with verified Mithila GSTIN
    const contactRes = await page.goto("/contact");
    expect(contactRes?.status()).toBe(200);
    await expect(page.locator("body")).toContainText("07AGUPM2548P1ZH");

    // Checkout route returns 200 (never 404!)
    const checkoutRes = await page.goto("/checkout");
    expect(checkoutRes?.status()).toBe(200);

    // WCAG 2.2 AA scan across /fabrics, /swatches, /remnants, /contact, /checkout, /about, and /journal
    for (const route of [
      "/fabrics",
      "/category/linen",
      "/category/fleece",
      "/swatches",
      "/remnants",
      "/contact",
      "/checkout",
      "/about",
      "/journal",
    ]) {
      await page.goto(route);
      const mainCount = await page.locator("main").count();
      expect(mainCount).toBe(1);
      const routeAxe = await new AxeBuilder({ page })
        .withTags(["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa"])
        .analyze();
      expect(
        routeAxe.violations.filter(
          (v) => v.impact === "critical" || v.impact === "serious"
        )
      ).toEqual([]);
    }
  });
});
