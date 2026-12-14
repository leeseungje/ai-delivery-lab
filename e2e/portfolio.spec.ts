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

test("History opens the career journey and returns to the existing portfolio", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("link", { name: "History", exact: true }).click();
  await expect(page).toHaveURL(/\/history\/?$/);
  await expect(page.getByRole("heading", { level: 1, name: /걸어온 시간이/ })).toBeVisible();
  await expect(page.getByRole("heading", { name: "이프론트" })).toBeAttached();
  await expect(page.getByRole("heading", { name: "엔씨소프트" })).toBeAttached();
  const journey = page.getByRole("region", { name: "경력 일대기" });
  const winterWalker = journey.getByRole("img", { name: /겨울 옷을 입고 걷는 안경 쓴 캐릭터/ });
  await expect(winterWalker).toBeVisible();
  await expect(winterWalker).toHaveAttribute("data-walk-frame", /[0-7]/);
  await expect.poll(() => winterWalker.evaluate((sprite) => getComputedStyle(sprite).backgroundImage)).toContain("walk8-winter.png");
  const initialWalkFrame = await winterWalker.getAttribute("data-walk-frame");
  await expect.poll(() => winterWalker.locator("..").evaluate((walker) => getComputedStyle(walker).animationName)).toContain("career-walk-cycle");

  await page.getByRole("heading", { name: "드래곤플라이" }).scrollIntoViewIfNeeded();
  await expect(journey.getByRole("img", { name: /가을 옷을 입고 걷는 안경 쓴 캐릭터/ })).toBeVisible();
  await page.evaluate(() => window.scrollTo({ top: (document.documentElement.scrollHeight - window.innerHeight) * 0.5, behavior: "instant" }));
  await expect.poll(async () => journey.locator('[role="img"][data-walk-frame]').first().getAttribute("data-walk-frame")).not.toBe(initialWalkFrame);
  await expect.poll(() => page.getByTestId("career-road-track").getAttribute("style")).not.toContain("translateX(-0%)");
  await expect(page.getByTestId("career-scenery-track")).toBeVisible();
  await page.getByRole("heading", { name: "엔씨소프트" }).scrollIntoViewIfNeeded();

  await page.getByRole("link", { name: "포트폴리오 홈으로 이동" }).click();
  await expect(page).toHaveURL(/\/$/);
  await expect(page.getByRole("heading", { level: 1, name: /복잡한 화면을 정리하고/ })).toBeVisible();
});

test("career playback scrolls through the timeline while the traveler stays in place", async ({ page }) => {
  await page.goto("/history");
  const scene = page.locator("[data-auto-playing]");
  const playbackButton = page.getByTestId("career-playback");
  await playbackButton.click();
  await expect(scene).toHaveAttribute("data-auto-playing", "true");
  await expect.poll(async () => Number(await scene.getAttribute("data-active-index")), { timeout: 8000 }).toBeGreaterThan(0);
  await playbackButton.click();
  await expect(scene).toHaveAttribute("data-auto-playing", "false");
  await expect(page.getByRole("button", { name: "봄" })).toBeVisible();
  await page.getByRole("button", { name: "여름" }).click();
  await expect(scene).toHaveAttribute("data-season", "summer");
  const pageRoot = page.locator("main[data-season]");
  await expect(pageRoot).toHaveAttribute("data-season", "summer");
  await expect(page.getByTestId("career-hero-landscape")).toHaveAttribute("data-season", "summer");
  await expect.poll(() => scene.evaluate((element) => getComputedStyle(element).getPropertyValue("--sky-top").trim())).toBe("#75b7bf");
  await expect.poll(() => pageRoot.evaluate((element) => getComputedStyle(element).getPropertyValue("--page-paper").trim())).toBe("#e7efd9");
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
