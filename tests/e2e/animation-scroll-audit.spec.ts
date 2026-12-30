import { expect, test } from "@playwright/test";

/**
 * Animation, Lenis Smooth-Scroll, GSAP ScrollTrigger & Mid-Flight Interruption Suite
 * Verifies:
 * 1. Restored "The Architecture of Drape." full-bleed cinematic Hero + Pause/Play motion control
 * 2. Smooth scroll down Home -> GSAP ScrollTrigger `.atelier-pillar` entrance -> zero console/page errors
 * 3. Client-side App Router navigation scroll reset (`window.scrollY === 0` across `/` -> `/category/linen` -> `/fabrics/[slug]`)
 * 4. High-Trust PDP 4x Pick-Glass Loupe canvas (`object-cover` CORS-safe draw) + 4x Lightbox scroll lock & Escape dismissal
 * 5. Rapid mid-flight interruption & exiting-overlay click pass-through (`CartDrawer`, `FloatingChat`, Mobile Nav)
 * 6. `prefers-reduced-motion: reduce` video auto-pause & non-animated static visibility
 */

test.describe("Fabriclicious Animation, Scroll-Motion & Interruption Audit", () => {
  test("Desktop scroll choreography, Hero motion controls, route scroll reset & 4x Loupe inspection run with zero errors", async ({
    page,
  }) => {
    const runtimeErrors: string[] = [];
    page.on("pageerror", (err) => runtimeErrors.push(`pageerror: ${err.message}`));
    page.on("console", (msg) => {
      if (msg.type() === "error") {
        const text = msg.text();
        // Ignore third-party GTM blocked/network noise in local headless runs if any
        if (!text.includes("googletagmanager")) {
          runtimeErrors.push(`console.error: ${text}`);
        }
      }
    });

    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto("/");

    // 1. Verify restored "The Architecture of Drape." Hero & Pause/Play control
    await expect(page.locator("h1")).toContainText("The Architecture");
    await expect(page.locator("h1")).toContainText("of Drape.");
    await expect(
      page.getByRole("link", { name: /Explore The Archive/i })
    ).toBeVisible();
    await expect(
      page.getByRole("link", { name: /Order Swatch Portfolio/i })
    ).toBeVisible();

    const pauseBtn = page.getByRole("button", {
      name: /Pause Motion/i,
    });
    await expect(pauseBtn).toBeVisible();
    await pauseBtn.click();
    await expect(
      page.getByRole("button", { name: /Play Motion/i })
    ).toBeVisible();
    const isPausedAfterClick = await page
      .locator("section video")
      .first()
      .evaluate((v: HTMLVideoElement) => v.paused);
    expect(isPausedAfterClick).toBe(true);

    // 2. Scroll smoothly through Home sections and verify GSAP ScrollTrigger `.atelier-pillar` completes cleanly
    await page.evaluate(() => window.scrollTo({ top: 1800, behavior: "instant" }));
    await page.waitForTimeout(350);
    await page.evaluate(() =>
      window.scrollTo({
        top: document.documentElement.scrollHeight,
        behavior: "instant",
      })
    );
    await page.waitForTimeout(700);

    const pillarOpacities = await page
      .locator(".atelier-pillar")
      .evaluateAll((els) =>
        els.map((el) => Number(window.getComputedStyle(el).opacity))
      );
    expect(pillarOpacities.length).toBe(3);
    for (const op of pillarOpacities) {
      expect(op).toBeGreaterThan(0.95);
    }

    // 3. Client-side navigation scroll reset: scroll to 850px on `/`, click `/category/linen` -> must land at scrollY === 0
    await page.evaluate(() => window.scrollTo({ top: 850, behavior: "instant" }));
    await page.waitForTimeout(100);
    expect(await page.evaluate(() => window.scrollY)).toBeGreaterThan(400);

    const linenCategoryCard = page
      .locator('#fabric-categories a[href="/category/linen"]')
      .first();
    await linenCategoryCard.click();
    await expect(page).toHaveURL(/\/category\/linen$/);
    await expect
      .poll(async () => page.evaluate(() => Math.round(window.scrollY)), {
        timeout: 4000,
      })
      .toBeLessThanOrEqual(2);

    // 4. Scroll down on `/category/linen`, click into a stocked PDP `/fabrics/[slug]` -> must reset scrollY === 0
    await page.evaluate(() => window.scrollTo({ top: 500, behavior: "instant" }));
    const firstBoltLink = page.locator('a[href^="/fabrics/"]').first();
    await firstBoltLink.click();
    await expect(page).toHaveURL(/\/fabrics\/.+/);
    await expect
      .poll(async () => page.evaluate(() => Math.round(window.scrollY)), {
        timeout: 4000,
      })
      .toBeLessThanOrEqual(2);

    // 5. High-Trust PDP 4x Macro Weave Loupe hover + Lightbox scroll lock & Escape dismissal
    const loupeTrigger = page.getByRole("button", {
      name: /Inspect 4× Weave/i,
    });
    await expect(loupeTrigger).toBeVisible();

    const loupeContainer = loupeTrigger.locator("..");
    const box = await loupeContainer.boundingBox();
    if (box) {
      await page.mouse.move(box.x + box.width * 0.5, box.y + box.height * 0.5);
      await page.waitForTimeout(120);
      await page.mouse.move(box.x + box.width * 0.6, box.y + box.height * 0.45);
      await page.waitForTimeout(120);
    }

    await loupeTrigger.click();
    const lightboxDialog = page.getByRole("dialog", {
      name: /4× Macro Weave Inspection/i,
    });
    await expect(lightboxDialog).toBeVisible();
    expect(
      await page.evaluate(() => document.documentElement.style.overflow)
    ).toBe("hidden");

    await page.keyboard.press("Escape");
    await expect(lightboxDialog).toBeHidden();
    expect(
      await page.evaluate(() => document.documentElement.style.overflow)
    ).not.toBe("hidden");

    expect(runtimeErrors).toEqual([]);
  });

  test("Rapid mid-flight interruption & exiting-overlay click pass-through never blocks clicks or leaks scroll locks", async ({
    page,
  }) => {
    const runtimeErrors: string[] = [];
    page.on("pageerror", (err) => runtimeErrors.push(`pageerror: ${err.message}`));

    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto("/");

    const cartOpenBtn = page.getByRole("button", {
      name: /Open cutting bag/i,
    });

    // Rapidly interrupt CartDrawer 4 times mid-transition (60ms < 340ms drawer duration)
    for (let i = 0; i < 4; i++) {
      await cartOpenBtn.click();
      await page.waitForTimeout(60);
      await page.keyboard.press("Escape");
      await page.waitForTimeout(60);
    }

    // Open CartDrawer, press Escape to trigger 200ms exit fade, and IMMEDIATELY (30ms into exit!) click "Swatches" nav link
    await cartOpenBtn.click();
    await expect(
      page.getByRole("dialog", { name: "Cutting bag" })
    ).toBeVisible();
    await page.keyboard.press("Escape");
    await page.waitForTimeout(30);

    await page
      .locator('header nav[aria-label="Primary navigation"] a[href="/swatches"]')
      .click();
    await expect(page).toHaveURL(/\/swatches$/);

    // Scroll lock must be 100% released
    expect(
      await page.evaluate(() => document.documentElement.style.overflow)
    ).not.toBe("hidden");

    // Non-blocking corner FloatingChat popover must NOT block header Cutting Bag clicks or lock desktop scroll
    const chatOpenBtn = page.getByRole("button", {
      name: /Open textile cutting-desk assistant/i,
    });
    await chatOpenBtn.click();
    await expect(
      page.getByRole("dialog", { name: /Fabriclicious textile assistant/i })
    ).toBeVisible();
    expect(
      await page.evaluate(() => document.documentElement.style.overflow)
    ).not.toBe("hidden");

    // Open CartDrawer while FloatingChat popover is ALSO open -> header click succeeds & CartDrawer locks scroll
    await cartOpenBtn.click();
    await expect(
      page.getByRole("dialog", { name: "Cutting bag" })
    ).toBeVisible();
    expect(
      await page.evaluate(() => document.documentElement.style.overflow)
    ).toBe("hidden");

    // Close CartDrawer via close button -> scroll unlocks cleanly while FloatingChat stays open
    await page.getByRole("button", { name: "Close cutting bag" }).click();
    await expect(
      page.getByRole("dialog", { name: "Cutting bag" })
    ).toBeHidden();
    expect(
      await page.evaluate(() => document.documentElement.style.overflow)
    ).not.toBe("hidden");

    // Close FloatingChat via Escape / close button
    await page.getByRole("button", { name: "Close assistant" }).click();
    await expect(
      page.getByRole("dialog", { name: /Fabriclicious textile assistant/i })
    ).toBeHidden();

    // Test ref-counted overlapping scroll locks across TWO full-screen modals (Mobile Nav + CartDrawer at 375x812)
    await page.setViewportSize({ width: 375, height: 812 });
    const mobileNavToggle = page.getByRole("button", {
      name: "Toggle navigation menu",
    });
    await mobileNavToggle.click();
    await expect(
      page.getByRole("dialog", { name: "Storefront navigation" })
    ).toBeVisible();
    expect(
      await page.evaluate(() => document.documentElement.style.overflow)
    ).toBe("hidden");

    // Open CartDrawer while Mobile Nav is still open (ref-count = 2)
    await cartOpenBtn.click();
    await expect(
      page.getByRole("dialog", { name: "Cutting bag" })
    ).toBeVisible();
    await page.getByRole("button", { name: "Close cutting bag" }).click();
    await expect(
      page.getByRole("dialog", { name: "Cutting bag" })
    ).toBeHidden();
    // Mobile Nav is STILL open, so ref-count = 1 -> overflow MUST stay hidden!
    expect(
      await page.evaluate(() => document.documentElement.style.overflow)
    ).toBe("hidden");

    // Close Mobile Nav -> ref-count = 0 -> overflow MUST unlock!
    await mobileNavToggle.click();
    await expect(
      page.getByRole("dialog", { name: "Storefront navigation" })
    ).toBeHidden();
    expect(
      await page.evaluate(() => document.documentElement.style.overflow)
    ).not.toBe("hidden");

    // Rapid 50ms mid-transition toggle on Mobile Nav
    await mobileNavToggle.click();
    await page.waitForTimeout(50);
    await mobileNavToggle.click();
    await expect(
      page.getByRole("dialog", { name: "Storefront navigation" })
    ).toBeHidden();
    expect(
      await page.evaluate(() => document.documentElement.style.overflow)
    ).not.toBe("hidden");

    expect(runtimeErrors).toEqual([]);
  });

  test("prefers-reduced-motion: reduce pauses Hero video automatically and keeps all sections immediately visible", async ({
    browser,
  }) => {
    const context = await browser.newContext({
      viewport: { width: 1440, height: 900 },
      reducedMotion: "reduce",
    });
    const page = await context.newPage();

    const runtimeErrors: string[] = [];
    page.on("pageerror", (err) => runtimeErrors.push(`pageerror: ${err.message}`));

    await page.goto("/");
    await expect(page.locator("h1")).toContainText("The Architecture");

    const videoPaused = await page
      .locator("section video")
      .first()
      .evaluate((v: HTMLVideoElement) => v.paused);
    expect(videoPaused).toBe(true);

    const pillarOpacities = await page
      .locator(".atelier-pillar")
      .evaluateAll((els) =>
        els.map((el) => Number(window.getComputedStyle(el).opacity))
      );
    expect(pillarOpacities).toEqual([1, 1, 1]);

    expect(runtimeErrors).toEqual([]);
    await context.close();
  });
});
