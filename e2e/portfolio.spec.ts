import { expect, test } from "@playwright/test";

test("the save-failure mission compares input loss with a successful retry", async ({ page }) => {
  await page.goto("/#frontend-mission");
  const mission = page.getByRole("region", { name: "30초 프론트엔드 미션" });
  const cleared = mission.getByRole("form", { name: "A 비용 신청서" });
  const preserved = mission.getByRole("form", { name: "B 비용 신청서" });
  const reason = "사내 행사 준비에 필요합니다.";

  await cleared.getByLabel("신청 사유").fill(reason);
  await preserved.getByLabel("신청 사유").fill(reason);
  await cleared.getByRole("button", { name: "저장", exact: true }).click();
  await expect(cleared.getByLabel("신청 사유")).toHaveValue("");
  await expect(cleared.getByRole("button", { name: "다시 저장" })).toBeDisabled();

  await preserved.getByRole("button", { name: "저장", exact: true }).click();
  await expect(preserved.getByLabel("신청 사유")).toHaveValue(reason);
  await expect(mission.getByText("같은 저장 오류라도", { exact: false })).toBeVisible();
  await preserved.getByRole("button", { name: "다시 저장" }).click();
  await expect(preserved.getByRole("status")).toHaveText("예시 신청서를 저장했어요.");

  await mission.getByRole("button", { name: "처음부터 다시" }).click();
  await expect(cleared.getByLabel("신청 사유")).toHaveValue(await preserved.getByLabel("신청 사유").inputValue());
  await expect(preserved.getByRole("button", { name: "저장", exact: true })).toBeEnabled();
});

test("the portrait guide works with reduced motion and links to the mission", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  const portrait = page.getByRole("button", { name: "캐릭터의 포트폴리오 안내" });
  const guide = page.getByRole("navigation", { name: "캐릭터 안내" });

  await portrait.focus();
  await portrait.press("Enter");
  await expect(guide).toBeVisible();
  await expect(portrait).toHaveAttribute("aria-expanded", "true");
  await guide.getByRole("link", { name: "대표 작업 영상" }).press("Escape");
  await expect(guide).toBeHidden();
  await expect(portrait).toBeFocused();

  await portrait.press("Space");
  await guide.getByRole("link", { name: "30초 프론트엔드 미션" }).click();
  await expect(page).toHaveURL(/#frontend-mission$/);
  await expect(guide).toBeHidden();
  await expect(portrait).toBeInViewport();
});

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

test("Korean requests combine independent appearance settings and reset rendered styles", async ({ page }) => {
  await page.goto("/");
  const main = page.locator("#portfolio-home");
  const headline = page.locator(".hero h1");
  const prompt = page.getByLabel("이 페이지를 어떻게 바꿀까요?");
  const apply = page.getByRole("button", { name: "페이지에 적용" });
  const initialColor = await headline.evaluate((element) => getComputedStyle(element).color);
  const initialBackground = await main.evaluate((element) => getComputedStyle(element).backgroundColor);

  await prompt.fill('배경은 라벤더, 글자색은 남색, 강조색은 #127067로 하고 제목은 "화면을 만드는 사람"으로, 가운데 배치와 세리프 글꼴, 여백은 넓게, 프로필 움직임은 줄여줘.');
  await apply.click();
  await expect(main).toHaveCSS("background-color", "rgb(245, 240, 250)");
  await expect(main).toHaveAttribute("data-portfolio-font", "serif");
  await expect(main).toHaveAttribute("data-portfolio-layout", "centered");
  await expect(main).toHaveAttribute("data-portfolio-density", "spacious");
  await expect(main).toHaveAttribute("data-portrait-still", "true");
  await expect(headline).toHaveText("화면을 만드는 사람");
  await expect(headline).toHaveCSS("color", "rgb(25, 52, 82)");
  await expect(page.locator(".hero .button-primary")).toHaveCSS("background-color", "rgb(18, 112, 103)");

  await prompt.fill("글씨색만 #512b75로 바꿔줘.");
  await apply.click();
  await expect(headline).toHaveCSS("color", "rgb(81, 43, 117)");
  await expect(main).toHaveCSS("background-color", "rgb(245, 240, 250)");

  await page.getByRole("button", { name: "원래대로" }).click();
  await expect(main).toHaveAttribute("data-portfolio-palette", "mint");
  await expect(main).toHaveCSS("background-color", initialBackground);
  await expect(main).toHaveAttribute("data-portfolio-layout", "split");
  await expect(main).toHaveAttribute("data-portfolio-font", "jua");
  await expect(main).toHaveAttribute("data-portfolio-density", "normal");
  await expect(main).not.toHaveAttribute("data-portrait-still", "true");
  await expect(headline).toHaveText(/복잡한 화면을 정리하고/);
  await expect(headline).toHaveCSS("color", initialColor);
});

test("project recordings load with pointer, keyboard and touch selection", async ({ page, browser }) => {
  await page.goto("/");
  const projects = page.locator("#projects");
  const video = projects.locator("video");
  await expect.poll(() => video.evaluate((element) => (element as HTMLVideoElement).videoWidth)).toBeGreaterThan(0);
  await projects.getByRole("link", { name: /ERP Automation/ }).hover();
  await expect(video).toHaveAttribute("src", /erp\.webm$/);
  await expect.poll(() => video.evaluate((element) => (element as HTMLVideoElement).currentTime)).toBeGreaterThan(0);
  await projects.getByRole("link", { name: /Dokkaebi Poker/ }).focus();
  await expect(video).toHaveAttribute("src", /poker\.webm$/);
  await expect.poll(() => video.evaluate((element) => (element as HTMLVideoElement).videoWidth)).toBeGreaterThan(0);

  const mobile = await browser.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, reducedMotion: "reduce" });
  try {
    const touch = await mobile.newPage();
    await touch.goto("/");
    await touch.getByRole("button", { name: "ERP Automation 영상 보기" }).tap();
    const mobileVideo = touch.locator("#work-preview video");
    await expect(mobileVideo).toHaveAttribute("src", /erp\.webm$/);
    await expect(mobileVideo).not.toHaveAttribute("autoplay", "");
    await expect(mobileVideo).toBeInViewport();
  } finally {
    await mobile.close();
  }
});

test("image route validates new subjects and reports missing credentials", async ({ request }) => {
  const invalid = await request.post("/api/character-image", { data: { prompt: " " } });
  expect(invalid.status()).toBe(400);
  const chicken = await request.post("/api/character-image", { data: { prompt: "노란 장화를 신은 닭" } });
  expect(chicken.status()).toBe(503);
});
