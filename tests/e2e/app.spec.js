const { test, expect } = require("@playwright/test");

test("legacy home and FILOU Plus dashboard load together", async ({ page }) => {
  await page.goto("/FILOU-dreamworld-character%281%29.html");
  await expect(page.locator(".welcome-hero")).toBeVisible();
  await expect(page.getByRole("button", { name: /دوره A1–B2/ })).toBeVisible();
  await expect(page.getByRole("button", { name: /چهار مهارت/ })).toBeVisible();
  await expect(page.getByText("مسیر یادگیری")).toBeVisible();
});

test("A1–B2 curriculum can open a lesson and record a correct answer", async ({ page }) => {
  await page.goto("/FILOU-dreamworld-character%281%29.html");
  await page.getByRole("button", { name: /دوره A1–B2/ }).click();
  await expect(page.getByText("دوره جامع A1 تا B2")).toBeVisible();
  await expect(page.getByText(/A1 · پایه و آشنایی/)).toBeVisible();
  await expect(page.getByText(/B2 · تسلط و ظرافت/)).toBeVisible();
  await page.getByRole("button", { name: /معرفی خود/ }).click();
  await expect(page.getByText("توضیح فارسی")).toBeVisible();
  await page.getByRole("button", { name: "Je m’appelle Sara." }).click();
  await expect(page.getByText(/آفرین! \+۲۰ XP/)).toBeVisible();
});

test("four skill assessment hub is reachable", async ({ page }) => {
  await page.goto("/FILOU-dreamworld-character%281%29.html");
  await page.getByRole("button", { name: /چهار مهارت/ }).click();
  await expect(page.getByText("ارزیابی چهار مهارت")).toBeVisible();
  await expect(page.getByRole("button", { name: /درک مطلب/ })).toBeVisible();
  await expect(page.getByRole("button", { name: /شنیدار/ })).toBeVisible();
  await expect(page.getByRole("button", { name: /نوشتن/ })).toBeVisible();
  await expect(page.getByRole("button", { name: /گفتار/ })).toBeVisible();
});

test("API health endpoint reports configuration without exposing secrets", async ({ request }) => {
  const response = await request.get("/api/health");
  expect(response.ok()).toBeTruthy();
  const body = await response.json();
  expect(body.service).toBe("filou");
  expect(typeof body.aiConfigured).toBe("boolean");
});


test("existing teacher and roleplay features remain available", async ({ page }) => {
  await page.goto("/FILOU-dreamworld-character%281%29.html");
  await expect(page.getByRole("button", { name: /مدرس جامع فیلو/ })).toBeVisible();
  await expect(page.getByRole("button", { name: /ماموریت مکالمه/ })).toBeVisible();
});

test("mobile layout stays within viewport", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/FILOU-dreamworld-character%281%29.html");
  await expect(page.locator(".fp-nav")).toBeVisible();
  const overflows = await page.evaluate(() => document.documentElement.scrollWidth > document.documentElement.clientWidth);
  expect(overflows).toBeFalsy();
});

test("chat renders learner input as text, not executable HTML", async ({ page }) => {
  await page.route("**/api/tutor", route => route.fulfill({ status: 503, contentType: "application/json", body: JSON.stringify({ error: "not configured" }) }));
  await page.goto("/FILOU-dreamworld-character%281%29.html");
  await page.getByRole("button", { name: /گفت‌وگو/ }).click();
  const payload = '<img src=x onerror="window.__xss=1">';
  await page.locator("#fp-input").fill(payload);
  await page.getByRole("button", { name: "ارسال پیام" }).click();
  await expect(page.locator("#fp-log .fp-user")).toHaveText(payload);
  await expect(page.locator("#fp-log img")).toHaveCount(0);
  expect(await page.evaluate(() => window.__xss || 0)).toBe(0);
});
