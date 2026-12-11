import { expect, test } from "@playwright/test";

test("demo request runs through the review pipeline", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("heading", { level: 1, name: /복잡한 화면을 정리하고/ })).toBeVisible();
  await expect(page.getByRole("img", { name: "이승제 GitHub 프로필 이미지" })).toBeVisible();
  await expect(page.getByRole("heading", { name: "손에 익은 도구들" })).toBeVisible();
  await expect(page.getByRole("region", { name: "QUALITY & OPS" }).getByText("Playwright", { exact: true })).toBeVisible();

  await page.getByLabel("샘플 프로젝트").selectOption("search");
  await page.getByLabel("요구사항").fill("검색 결과의 요약 위젯이 비어 있으면 안내 문구를 보여 주세요.");
  await page.getByRole("button", { name: "파이프라인 실행" }).click();

  await expect(page.getByRole("heading", { name: "검토 기록" })).toBeVisible();
  await expect(page.getByText("가상 LLM 데모", { exact: false })).toBeVisible();
  await expect(page.getByText("계획", { exact: true })).toBeVisible();
  await expect(page.getByText("실제 코드 수정·테스트 실행·배포는 하지 않았습니다.", { exact: false })).toBeVisible();
});

test("short requests are rejected by the API contract", async ({ request }) => {
  const response = await request.post("/api/runs", {
    data: { project: "portal", request: "짧은 요청" },
  });

  expect(response.status()).toBe(400);
  const body = await response.json();
  expect(body.error).toBe("입력값을 확인해 주세요.");
});

test("roadmap steps check off as they enter the viewport", async ({ page }) => {
  await page.goto("/");
  const firstStep = page.getByTestId("roadmap-step-product-ui");
  await firstStep.scrollIntoViewIfNeeded();
  await expect(firstStep).toHaveClass(/is-checked/);
  const progress = page.getByRole("progressbar", { name: "로드맵 확인 진행률" });
  await expect.poll(async () => Number(await progress.getAttribute("aria-valuenow"))).toBeGreaterThan(0);

  const lastStep = page.getByTestId("roadmap-step-quality-ops");
  await lastStep.scrollIntoViewIfNeeded();
  await expect(lastStep).toHaveClass(/is-checked/);
});

test("Swagger page exposes the OpenAPI contract", async ({ page }) => {
  await page.goto("/api-docs");
  await expect(page.getByRole("heading", { name: "요청 계약과 실행 결과" })).toBeVisible();
  await expect(page.getByRole("button", { name: /POST \/api\/runs/ })).toBeVisible();

  const spec = await page.request.get("/api/openapi");
  expect(spec.ok()).toBeTruthy();
  const body = await spec.json();
  expect(body.openapi).toBe("3.0.3");
  expect(body.paths["/api/runs"].post).toBeDefined();
});
