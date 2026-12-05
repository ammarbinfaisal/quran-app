import { expect, test } from "@playwright/test";

const VIEWPORTS = [
  { name: "320 (iPhone SE 1st gen)", width: 320, height: 568 },
  { name: "360 (Galaxy S)", width: 360, height: 780 },
  { name: "375 (iPhone SE)", width: 375, height: 667 },
  { name: "390 (iPhone 14)", width: 390, height: 844 },
];

const ROUTES = [
  { name: "mushaf", path: "/p/1" },
  { name: "verse-by-verse", path: "/v/s/2" },
  { name: "scroll", path: "/s/p/1" },
];

for (const viewport of VIEWPORTS) {
  for (const route of ROUTES) {
    test(`bottom nav is a single slim row: ${route.name} @ ${viewport.name}`, async ({
      page,
    }) => {
      await page.setViewportSize({ width: viewport.width, height: viewport.height });
      await page.goto(route.path, { waitUntil: "domcontentloaded" });
      await page.waitForSelector(".reader-bottom-nav", { timeout: 30_000 });
      await page.waitForSelector('button[aria-label="Reading mode: Page"]', { timeout: 30_000 });
      await page.evaluate(() => {
        (window as unknown as { __showChrome?: () => void }).__showChrome?.();
      });
      await page.waitForTimeout(400);

      const layout = await page.evaluate(() => {
        const nav = document.querySelector<HTMLElement>(".reader-bottom-nav")!;
        const inner = nav.querySelector<HTMLElement>(".reader-bottom-nav-inner")!;
        const groups = Array.from(
          nav.querySelectorAll<HTMLElement>("[data-nav-row]"),
        ).map((el) => el.getBoundingClientRect());
        const isVisible = (el: HTMLElement) => el.getClientRects().length > 0;
        const controls = Array.from(
          inner.querySelectorAll<HTMLElement>("a, button"),
        ).filter(isVisible).map((el) => {
          const r = el.getBoundingClientRect();
          return { label: el.getAttribute("aria-label"), left: r.left, right: r.right, height: r.height };
        });
        const segments = Array.from(
          inner.querySelectorAll<HTMLElement>('button[aria-pressed]'),
        ).map((el) => {
          const r = el.getBoundingClientRect();
          return { label: el.getAttribute("aria-label"), width: r.width, height: r.height };
        });
        const actionButtons = Array.from(
          inner.querySelectorAll<HTMLElement>('[data-nav-row="actions"] a, [data-nav-row="actions"] button'),
        ).filter(isVisible).map((el) => {
          const r = el.getBoundingClientRect();
          return { label: el.getAttribute("aria-label"), width: r.width, height: r.height };
        });
        const label = inner.querySelector<HTMLElement>('[aria-label="Open navigation"]');
        const labelRect = label?.getBoundingClientRect();
        return {
          labelWidth: labelRect?.width ?? 0,
          segments,
          actionButtons,
          hasShare: !!inner.querySelector('[aria-label="Share"]'),
          navHeight: nav.getBoundingClientRect().height,
          innerOverflow: inner.scrollWidth - inner.clientWidth,
          viewportWidth: window.innerWidth,
          groupTops: groups.map((r) => r.top + r.height / 2),
          controls,
        };
      });

      // Single row: every group shares (roughly) the same vertical center.
      const centers = layout.groupTops;
      expect(Math.max(...centers) - Math.min(...centers)).toBeLessThanOrEqual(2);

      // Nothing overflows horizontally or leaves the viewport.
      expect(layout.innerOverflow).toBeLessThanOrEqual(0);
      for (const control of layout.controls) {
        expect(control.left, `${control.label} left`).toBeGreaterThanOrEqual(0);
        expect(control.right, `${control.label} right`).toBeLessThanOrEqual(layout.viewportWidth);
        expect(control.height, `${control.label} height`).toBeGreaterThan(0);
      }

      // Slim bar on small devices.
      expect(layout.navHeight).toBeLessThanOrEqual(56);

      // Action buttons keep a 44px touch target.
      for (const button of layout.actionButtons) {
        expect(button.width, `${button.label} width`).toBeGreaterThanOrEqual(44);
        expect(button.height, `${button.label} height`).toBeGreaterThanOrEqual(44);
      }

      // Switcher segments (and the sliding thumb) are circles.
      expect(layout.segments.length).toBeGreaterThanOrEqual(3);
      for (const segment of layout.segments) {
        expect(Math.abs(segment.width - segment.height), `${segment.label} round`).toBeLessThanOrEqual(1);
      }

      // The navigation label never collapses away (at least its icon shows).
      expect(layout.labelWidth).toBeGreaterThanOrEqual(28);

      // Share lives in the verse tap menu now.
      expect(layout.hasShare).toBe(false);

      await page.screenshot({
        path: `test-results/bottom-nav/${route.name}-${viewport.width}.png`,
        clip: {
          x: 0,
          y: viewport.height - 70,
          width: viewport.width,
          height: 70,
        },
      });
    });
  }
}
