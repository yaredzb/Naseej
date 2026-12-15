import { expect, test } from "@playwright/test";
for (const width of [1366, 375])
  for (const role of ["business", "student"]) {
    test(role + " profile and settings " + width, async ({ page }) => {
      await page.setViewportSize({ width, height: 900 });
      const url = "http://127.0.0.1:8021";
      const click = (name: string) =>
        page.getByRole("button", { name, exact: true }).first().click();
      const field = (label: string) => page.getByLabel(label, { exact: true });
      const snap = async (name: string) => {
        await page.evaluate(() => document.fonts.ready);
        await expect
          .poll(() => page.evaluate(() => document.body.scrollWidth))
          .toBe(width);
        await page.screenshot({
          path: "../.qa/" + role + "-" + name + width + ".png",
          fullPage: true,
        });
      };
      await page.goto(url + "/register");
      await field("Email").fill(role + Date.now() + "@example.org");
      await field("Password").fill("example-password");
      await page.locator("select").selectOption(role);
      await click("Create account");
      await field("Display name").fill("Studio Test");
      if (role === "business") await field("Business name").fill("Workshop");
      await click("Enter studio");
      await page.waitForURL("**/studio");
      await page.goto(url + "/profile");
      await field("Location").fill("Dubai");
      await click("Discard");
      await expect(field("Location")).toHaveValue("");
      await field("Location").fill("Dubai");
      if (role === "business") {
        await field("Craft").fill("Weaving");
        await snap("profile");
        await click("Public profile");
        await page.getByRole("switch", { name: "Business name" }).click();
        await expect(page.locator(".maker-preview")).toContainText("Workshop");
        await expect(page.locator(".maker-preview")).not.toContainText("Dubai");
        await snap("visibility");
        await click("Make all details private");
        await expect(page.locator(".maker-preview")).not.toContainText(
          "Workshop",
        );
        await page.getByRole("switch", { name: "Business name" }).click();
      } else {
        await expect(
          page.getByRole("button", { name: "Public profile" }),
        ).toHaveCount(0);
        await page
          .getByRole("combobox", { name: "Experience level" })
          .selectOption({ label: "Beginner" });
        await snap("profile");
      }
      await click("Save profile");
      await expect(page.getByRole("status")).toContainText("Changes saved");
      await page.reload();
      await expect(field("Location")).toHaveValue("Dubai");
      if (role === "business") {
        await expect(page.getByText("Public", { exact: true })).toBeVisible();
        const photo = await page.locator(".identity canvas").screenshot();
        await field("Profile photo").setInputFiles({
          name: "fabric.png",
          mimeType: "image/png",
          buffer: photo,
        });
        await expect(page.locator(".portrait img")).toBeVisible();
        await click("Save profile");
        await expect(page.getByRole("status")).toContainText("Changes saved");
        await page.reload();
        await expect(page.locator(".portrait img")).toBeVisible();
        await click("Remove");
        await click("Save profile");
        await expect(page.getByRole("status")).toContainText("Changes saved");
        await expect(page.locator(".portrait img")).toHaveCount(0);
      }
      await page.getByRole("link", { name: "Studio settings" }).click();
      await page
        .getByRole("combobox", { name: "Starting pattern" })
        .selectOption("plaid");
      await page.getByRole("spinbutton", { name: /Width/ }).fill("39");
      await page.getByRole("spinbutton", { name: /Threads per cm/ }).fill("5");
      await field("Autosave delay").selectOption("3000");
      await page.getByRole("switch", { name: "Yarn texture" }).click();
      await snap("settings");
      await click("Save settings");
      await expect(page.getByRole("status")).toContainText("Changes saved");
      await page.reload();
      await expect(page.getByRole("spinbutton", { name: /Width/ })).toHaveValue(
        "39",
      );
      await expect(
        page.getByRole("switch", { name: "Yarn texture" }),
      ).not.toBeChecked();
      await click("Restore defaults");
      await expect(page.getByRole("spinbutton", { name: /Width/ })).toHaveValue(
        "30",
      );
      await click("Discard");
      await expect(page.getByRole("spinbutton", { name: /Width/ })).toHaveValue(
        "39",
      );
      await click("Account & privacy");
      await snap("account");
      await page.goto(url + "/studio");
      await click("Start with plaid");
      await expect(page.getByRole("spinbutton", { name: /Width/ })).toHaveValue(
        "39",
      );
      await expect(
        page.getByRole("spinbutton", { name: /Threads per cm/ }),
      ).toHaveValue("5");
    });
  }
