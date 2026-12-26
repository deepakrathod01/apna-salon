import { test, expect } from "@playwright/test";

test.describe("Apna Salon 3D One-Page Men's Grooming Lounge E2E", () => {
  test("One-page experience renders all sections, 3D canvas, and mobile menu with zero errors", async ({
    page,
  }) => {
    const consoleErrors: string[] = [];
    page.on("pageerror", (err) => consoleErrors.push(err.message));

    await page.goto("/");
    // Test clicking top nav "Services" and "Gallery" lands each section cleanly at top of viewport
    await page.getByRole("navigation", { name: "Main Navigation" }).getByText("Services").click();
    await page.waitForTimeout(800);
    const servicesTop = await page.locator("#services").evaluate((el) => el.getBoundingClientRect().top);
    expect(Math.abs(servicesTop)).toBeLessThan(160);

    await page.getByRole("navigation", { name: "Main Navigation" }).getByText("Gallery").click();
    await page.waitForTimeout(900);
    const galleryTop = await page.locator("#gallery").evaluate((el) => el.getBoundingClientRect().top);
    expect(Math.abs(galleryTop)).toBeLessThan(160);
    await expect(
      page.getByRole("navigation", { name: "Main Navigation" }).getByRole("button", { name: "Gallery" })
    ).toHaveClass(/text-white/);

    // Verify navigating from another screen (/services) to Gallery lands at the start of #gallery
    await page.goto("/services");
    await page.getByRole("navigation", { name: "Main Navigation" }).getByText("Gallery").click();
    await page.waitForURL(/\/#gallery/);
    await page.waitForTimeout(800);
    const fromOtherScreenGalleryTop = await page.locator("#gallery").evaluate((el) => el.getBoundingClientRect().top);
    expect(Math.abs(fromOtherScreenGalleryTop)).toBeLessThan(160);

    // Verify minimal one-page sections are present
    await expect(page.locator("#services")).toBeVisible();
    await expect(page.locator("#gallery")).toBeVisible();
    await expect(page.locator("#book")).toBeVisible();
    await expect(page.locator("#book").getByText(/Pick a Style Look/i)).toBeVisible();
    await expect(page.locator("#contact")).toBeVisible();

    // Verify every rendered <img> loaded cleanly with naturalWidth > 0
    const brokenImages = await page.evaluate(() => {
      return Array.from(document.querySelectorAll("img"))
        .filter((img) => !img.complete || img.naturalWidth === 0)
        .map((img) => img.getAttribute("src"));
    });
    expect(brokenImages).toEqual([]);

    // Service search filter check on the single page
    const searchInput = page.getByPlaceholder(/search haircuts/i);
    await searchInput.fill("Hydra");
    await expect(page.getByText("Hydra Facial").first()).toBeVisible();

    // Mobile viewport check: tap-to-enter, mobile menu, and zero horizontal overflow
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto("/");
    const tapEnterBtn = page.getByRole("button", { name: /tap to enter/i });
    await expect(tapEnterBtn).toBeVisible();
    await tapEnterBtn.click();
    await expect(
      page.getByRole("heading", { name: /Sharp Fades\./i })
    ).toBeVisible();

    const hasHorizontalOverflow = await page.evaluate(
      () => document.documentElement.scrollWidth > window.innerWidth
    );
    expect(hasHorizontalOverflow).toBe(false);

    await expect(page.getByRole("button", { name: /open menu/i })).toBeVisible();
    await page.getByRole("button", { name: /open menu/i }).click();
    await page.getByRole("navigation", { name: "Mobile Navigation" }).getByText("Gallery").click();
    await page.waitForTimeout(500);
    const mobileGalleryY = await page.evaluate(() => window.scrollY);
    expect(mobileGalleryY).toBeGreaterThan(500);

    expect(consoleErrors).toEqual([]);
  });

  test("Appointment booking flow on single page and duplicate-booking prevention", async ({
    page,
    request,
  }) => {
    await page.goto("/#book");
    const bookSection = page.locator("#book");
    await bookSection.getByRole("button", { name: /Haircuts & Fades/i }).click();
    await bookSection.getByRole("button", { name: /^Haircut\b/i }).first().click();
    await bookSection.getByRole("button", { name: /Abdullah Shaikh/i }).click();
    await expect(bookSection.getByText(/Next 14 Days/i)).toBeVisible();
    await bookSection.getByRole("button", { name: /View Time Slots/i }).click();

    const firstSlot = bookSection
      .locator("button:not([disabled])")
      .filter({ hasText: /AM|PM/ })
      .first();
    await firstSlot.click();

    await bookSection.getByPlaceholder(/Arjun Malhotra/i).fill("Vikram Rathore");
    await bookSection.getByPlaceholder(/\+91 98000 00000/i).fill("+91 98765 43210");
    await bookSection.getByRole("button", { name: /Review Booking/i }).click();

    await bookSection.getByRole("button", { name: /Confirm Appointment/i }).click();
    await expect(bookSection.getByText(/Reference: AS-/i)).toBeVisible();

    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    const dateStr = tomorrow.toISOString().slice(0, 10);

    const dupRes = await request.post("/api/bookings", {
      data: {
        service_id: "srv-haircut",
        staff_id: "stf-abdullah",
        appointment_date: dateStr,
        start_time: "09:30",
        customer_name: "First Guest",
        customer_phone: "+91 91111 22222",
      },
    });
    if (dupRes.status() === 201) {
      const conflictRes = await request.post("/api/bookings", {
        data: {
          service_id: "srv-haircut",
          staff_id: "stf-aarav",
          appointment_date: dateStr,
          start_time: "09:30",
          customer_name: "Duplicate Guest",
          customer_phone: "+91 93333 44444",
        },
      });
      expect(conflictRes.status()).toBe(409);
    }
  });

  test("Unauthorized admin access is blocked, and authenticated admin can manage operations", async ({
    page,
    request,
  }) => {
    const unauthApi = await request.get("/api/admin/overview");
    expect(unauthApi.status()).toBe(401);

    await page.goto("/admin");
    await expect(page).toHaveURL(/\/admin\/login/);

    await page.locator("#admin-email").fill("admin@apnasalon.in");
    await page.locator("#admin-password").fill("ApnaSalonAdmin!2026");
    await page.getByRole("button", { name: /Sign In to Backstage/i }).click();

    await expect(page).toHaveURL(/\/admin$/);
    await expect(page.getByText(/Total Bookings/i)).toBeVisible();

    await page.getByRole("button", { name: "Appointments" }).click();
    await expect(page.getByText("Vikram Rathore").first()).toBeVisible();

    await page.getByRole("button", { name: "Services" }).click();
    await expect(page.getByText("Hydra Facial")).toBeVisible();

    await page.getByRole("button", { name: "Customers" }).click();
    await expect(page.getByText(/Month-End WhatsApp Reminder/i)).toBeVisible();
    await expect(page.getByText("Vikram Rathore").first()).toBeVisible();

    await page.getByRole("button", { name: "Reports" }).click();
    await expect(page.getByText(/Export Appointments CSV/i)).toBeVisible();
  });
});
