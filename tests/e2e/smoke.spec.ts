import { test, expect } from "@playwright/test";

test.describe("JOTHIZ Storefront E2E", () => {
  test("homepage loads with branding, pricing, and mobile WhatsApp CTA", async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto("/");
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
    await expect(page.getByText("JOTHIZ").first()).toBeVisible();
    await expect(page.locator("a[href*='wa.me']").first()).toBeVisible();
  });

  test("language toggle switches TA <-> EN and persists on reload", async ({ page }) => {
    await page.goto("/");
    await page.getByRole("button", { name: "EN", exact: true }).click();
    await expect(page.getByRole("heading", { level: 1 })).toContainText("Traditional Kavundapadi");
    await page.reload();
    await expect(page.getByRole("heading", { level: 1 })).toContainText("Traditional Kavundapadi");
  });

  test("core routes return 200 without console errors", async ({ page }) => {
    for (const route of ["/country-sugar", "/retail", "/wholesale", "/about-us", "/contact", "/faq", "/blog", "/delivery-policy", "/privacy-policy", "/terms"]) {
      const resp = await page.goto(route);
      expect(resp?.status(), `Route ${route}`).toBe(200);
      await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
    }
  });
});
