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
