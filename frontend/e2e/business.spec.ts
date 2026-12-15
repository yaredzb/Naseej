import { test, expect } from "@playwright/test";
for (const width of [375, 1366])
  test("Business lifecycle " + width, async ({ page }) => {
    await page.setViewportSize({ width, height: 850 });
    const click = (name: string) =>
      page.getByRole("button", { name, exact: true }).first().click();
    await page.goto("http://127.0.0.1:8021/register");
    await click("Next sample");
    await expect(page.getByText("Indigo stripe")).toBeVisible();
    await page.getByLabel("Email").fill(Date.now() + "@example.org");
    await page.getByLabel("Password", { exact: true }).fill("example-password");
    await page.locator("select").selectOption("business");
    await click("Create account");
    await page.getByLabel("Display name").fill("Browser test");
    await click("Enter studio");
    await page.waitForURL("**/studio");
    if (width < 768) {
      await click("Menu");
      await expect(page.getByRole("link", { name: "Products" })).toBeVisible();
      await page.keyboard.press("Escape");
      await expect(page.getByRole("link", { name: "Products" })).toBeHidden();
    }
    await click("Start with gingham");
    await expect(page.getByLabel("Project name")).toBeVisible();
    await expect
      .poll(() => page.evaluate(() => document.body.scrollWidth))
      .toBe(width);
    const size = page.getByLabel("Width (cm)");
    await size.fill("70");
    await size.press("Enter");
    await expect(page.getByRole("alert")).toContainText("5 to 60");
    await expect(size).toHaveValue("30");
    await click("Assistant");
    await page.locator("textarea").fill("red and black checks 40 by 60 cm");
    await click("Ask");
    await click("Discard");
    await click("Ask");
    await click("Apply");
    await click("Undo");
    await click("Redo");
    await click("Properties");
    await expect(page.getByLabel("Width (cm)")).toHaveValue("40");
    await page.getByText("manufacture", { exact: true }).click();
    await click("Next step");
    await expect(page.getByText("Saved", { exact: true })).toBeVisible();
    await page.reload();
    await expect(page.getByLabel("Jump to step")).toHaveValue("1");
    await click("Ask about this step");
    await click("Ask");
    await expect(page.locator("form p")).toContainText("Thread");
    await page.getByText("manufacture", { exact: true }).click();
    const buffer = await page.locator("canvas").screenshot();
    await page.getByText("publish", { exact: true }).click();
    await click("Reserve QR code");
    await page
      .getByLabel("Finished photo")
      .setInputFiles({ name: "sample.png", mimeType: "image/png", buffer });
    await page.locator("[type=checkbox]").check();
    page.once("dialog", (d) => d.accept());
    await click("Publish product");
    await page.getByText("View public page").click();
    await expect(page.getByText("Create a matching design")).toBeVisible();
    await expect
      .poll(() => page.evaluate(() => document.body.scrollWidth))
      .toBe(width);
  });
