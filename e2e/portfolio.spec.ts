import { expect, test } from "@playwright/test";

test("the hobby tab matches the six prototype categories", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("link", { name: "취미", exact: true }).click();
  await expect(page).toHaveURL(/\/hobbies\/?$/);
  await expect(page.getByRole("tablist")).toHaveCSS("position", "sticky");
  await expect.poll(() => page.locator(".gorilla-wrap").evaluate((button) => button.getAnimations().some((animation) => animation instanceof CSSAnimation && animation.animationName === "sway"))).toBe(true);
  const tabs = page.getByRole("tab");
  const portrait = page.getByRole("button", { name: "취미 가이드 누르기" }).locator("img");
  const portraitSources = new Set<string>();
  await expect(tabs).toHaveText(["운동", "영화", "음악감상", "드라이브", "여행", "게임"]);
  for (const tab of await tabs.all()) {
    await tab.click();
    await expect(tab).toHaveAttribute("aria-selected", "true");
    await expect(page.getByRole("tabpanel")).toHaveAccessibleName((await tab.innerText()).trim());
    const id = await tab.getAttribute("data-hobby");
    await expect(portrait).toHaveAttribute("src", new RegExp(`/hobbies/${id}\\.webp$`));
    await expect.poll(() => portrait.evaluate((img: HTMLImageElement) => img.decode().then(() => img.currentSrc))).toMatch(new RegExp(`/hobbies/${id}\\.webp$`));
    portraitSources.add((await portrait.getAttribute("src")) ?? "");
  }
  expect(portraitSources.size).toBe(6);
  await tabs.last().press("ArrowRight");
  await expect(tabs.first()).toBeFocused();
  await expect(tabs.first()).toHaveAttribute("aria-selected", "true");
});

test("the gorilla and prototype detail cards work on mobile", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/hobbies");
  const guide = page.getByRole("button", { name: "취미 가이드 누르기" });
  const speech = page.getByRole("main").getByRole("status");
  await expect(guide.locator("img")).toHaveJSProperty("complete", true);
  expect(await guide.locator("img").evaluate((img: HTMLImageElement) => img.naturalWidth)).toBeGreaterThan(0);
  for (const line of ["점프 한 번!", "흔들흔들!", "꾸벅, 인사!"]) {
    await guide.click();
    await expect(speech).toContainText(line);
  }
  await page.getByRole("tab", { name: "여행" }).click();
  await expect(speech).toContainText("가끔은 훌쩍 떠나기도 해요.");
  const details = page.getByRole("tabpanel").locator("details").first();
  await details.locator("summary").click();
  await expect(details.locator(".d-more")).toBeVisible();
  await details.locator("summary").click();
  await expect(details.locator(".d-more")).toBeHidden();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(390);
});

test("the roaming character speaks by section, falls asleep and celebrates the ending", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.clock.install();
  await page.goto("/#projects");
  const speech = page.locator(".portrait-guide-message");
  await expect(speech).toHaveText("궁금한 작업을 고르면 영상으로 보여드릴게요.");
  await page.clock.fastForward(12_100);
  await expect(speech).toContainText("잠깐 졸고 있어요");
  await page.getByRole("button", { name: "캐릭터의 포트폴리오 안내" }).click();
  await expect(page.locator(".hero-art")).not.toHaveAttribute("data-guide-sleepy");
  await page.getByRole("button", { name: "캐릭터 안내 닫기" }).click();
  await page.locator("#approach").evaluate((section) => section.scrollIntoView({ block: "start", behavior: "instant" }));
  await expect(speech).toContainText("끝까지 봐주셔서 고마워요");
  await expect(page.locator(".portrait-guide-confetti i")).toHaveCount(6);
});

test("the portrait guide starts a tour at the chosen project and uses reduced motion", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  const portrait = page.getByRole("button", { name: "캐릭터의 포트폴리오 안내" });
  const guide = page.getByRole("navigation", { name: "캐릭터 안내" });

  await portrait.focus();
  await portrait.press("Enter");
  await expect(guide).toBeVisible();
  await expect(portrait).toHaveAttribute("aria-expanded", "true");
  const erp = guide.getByRole("link", { name: "반복되는 결재 업무 줄이기" });
  await erp.press("Escape");
  await expect(guide).toBeHidden();
  await expect(portrait).toBeFocused();

  await portrait.press("Space");
  await erp.click();
  await expect(page).toHaveURL(/#work-preview$/);
  await expect(guide).toBeHidden();
  await expect(portrait).toBeInViewport();
  const preview = page.locator("#work-preview");
  const video = preview.locator("video");
  await expect(video).toHaveAttribute("src", /erp\.webm$/);
  await expect(video).not.toHaveAttribute("autoplay");
  await expect(preview.getByText("제가 한 일")).toBeVisible();
  const next = preview.getByRole("button", { name: "다음 작업 보기" });
  await next.click();
  await expect(video).toHaveAttribute("src", /poker\.webm$/);
  await next.click();
  await expect(video).toHaveAttribute("src", /delivery\.webm$/);
  await preview.getByRole("button", { name: "둘러보기 마치기" }).click();
  await expect(preview.getByText("제가 한 일")).toBeHidden();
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
