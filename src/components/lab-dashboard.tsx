"use client";

import Link from "next/link";
import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import type { CSSProperties } from "react";
import type { SimpleIcon } from "simple-icons";
import {
  siGithub,
  siGrafana,
  siLighthouse,
  siNextdotjs,
  siNodedotjs,
  siOpenapiinitiative,
  siReact,
  siTailwindcss,
  siTypescript,
  siVitest,
  siZod,
} from "simple-icons";
import type { CreateRunInput, RunResponse } from "@/lib/contracts";
import { CharacterPreviewLab } from "./character-preview-lab";
import { SelectedWork, workTourOptions } from "./selected-work";
import type { WorkTour } from "./selected-work";
import { defaultAppearance, portfolioCopy } from "@/lib/portfolio-appearance";
import { PortfolioHeader } from "./portfolio-header";

type StackItem = { name: string; icon: SimpleIcon | "playwright"; description: string };

const stackGroups: { label: string; items: StackItem[] }[] = [
  { label: "FRONTEND", items: [
    { name: "Next.js", icon: siNextdotjs, description: "레거시 화면을 모노레포로 옮기고 라우트별 화면을 정리하는 데 사용했습니다." },
    { name: "React", icon: siReact, description: "신청·조회·검색처럼 상태와 예외가 다른 화면을 재사용 가능한 UI 단위로 나눴습니다." },
    { name: "TypeScript", icon: siTypescript, description: "API 계약과 화면 데이터의 경계를 명시해 연동 과정에서 생기는 누락을 줄였습니다." },
    { name: "Tailwind CSS", icon: siTailwindcss, description: "반응형 화면에서 간격과 상태별 스타일을 일관되게 유지하는 데 활용합니다." },
  ] },
  { label: "API & TOOLING", items: [
    { name: "Node.js", icon: siNodedotjs, description: "구형 Node·React 프로젝트의 런타임과 빌드 차이를 파악해 Next.js 이관 범위를 정했습니다." },
    { name: "OpenAPI", icon: siOpenapiinitiative, description: "BE Swagger에서 요청·응답 계약을 읽고 FE가 처리할 데이터 형태를 정리했습니다." },
    { name: "Zod", icon: siZod, description: "API 계약을 런타임에서도 검사하도록 스키마를 만들고 전환 누락을 확인했습니다." },
    { name: "GitHub", icon: siGithub, description: "PR·CI 결과를 검토하고 변경 코드가 배포 대상에 포함됐는지 확인하는 데 씁니다." },
  ] },
  { label: "QUALITY & OPS", items: [
    { name: "Playwright", icon: "playwright", description: "기획 조건을 브라우저 흐름으로 확인하고 화면 입력부터 결과까지 재현합니다." },
    { name: "Vitest", icon: siVitest, description: "Dokkaebi Poker의 족보 판정과 점수 계산을 UI와 분리해 검증했습니다." },
    { name: "Grafana", icon: siGrafana, description: "5xx와 응답 지연을 살펴 FE·BE 조치 대상을 나누고 수정 결과를 확인했습니다." },
    { name: "Lighthouse", icon: siLighthouse, description: "메인 화면 점수를 77→91로 개선하고 WorkLife 28개 화면 평균 98.0점을 확인했습니다." },
  ] },
];

const stageOrder = [
  { id: "understand", icon: "01", title: "요구 분석", caption: "모호한 요청을 조건으로" },
  { id: "plan", icon: "02", title: "작업 설계", caption: "범위와 수용 기준" },
  { id: "review", icon: "03", title: "독립 리뷰", caption: "누락과 위험 다시 확인" },
  { id: "verify", icon: "04", title: "검증 계획", caption: "변경에 맞는 체크" },
  { id: "report", icon: "05", title: "결과 기록", caption: "판단 근거를 남김" },
] as const;

const defaultProject = "worklife";
const sampleProjects: Record<CreateRunInput["project"], { label: string; request: string }> = {
  portal: {
    label: "Portal · 권한 설정 화면",
    request: "관리자가 사용자 권한을 바꿀 수 있게 해 주세요. 권한이 없는 사용자는 수정 버튼을 사용할 수 없어야 하고, 저장에 실패하면 기존 권한을 유지하고 오류를 알려 주세요.",
  },
  worklife: {
    label: "WorkLife · 복지 신청 흐름",
    request: "복지 신청을 수정한 뒤 목록으로 돌아오면, 방금 저장한 신청 내역이 보이도록 흐름을 개선해 주세요.",
  },
  search: {
    label: "Search · 검색 결과 위젯",
    request: "검색 결과가 없으면 안내 문구와 필터 초기화 버튼을 표시해 주세요. 필터를 초기화하면 검색어는 유지하고 결과를 다시 불러와 주세요.",
  },
};
const siteBasePath = process.env.NEXT_PUBLIC_BASE_PATH ?? "";
const isStaticPortfolio = process.env.NEXT_PUBLIC_GITHUB_PAGES === "true";
const guideMessages = {
  roadmap: "기획부터 테스트까지, 제가 하는 일이에요.",
  stack: "아이콘에 마우스를 올리면 어디에 쓰는지 볼 수 있어요.",
  projects: "궁금한 작업을 고르면 영상으로 보여드릴게요.",
  lab: "여기서 나만의 캐릭터를 만들고 가이드로 쓸 수 있어요.",
  "delivery-review": "개발 요청을 넣으면 AI가 빠진 조건을 찾아줘요.",
  approach: "끝까지 봐주셔서 고마워요! 🎉",
} as const;
type GuideSection = keyof typeof guideMessages;
const guideSectionIds = Object.keys(guideMessages).reverse() as GuideSection[];

const portraitReactions: { frames: Keyframe[]; duration: number }[] = [
  { frames: [{ transform: "none" }, { transform: "scale(1.07, .91)", offset: .18 }, { transform: "translateY(-27px) scale(.97, 1.04)", offset: .48 }, { transform: "none" }], duration: 580 },
  { frames: [{ transform: "rotate(0deg)" }, { transform: "rotate(360deg)" }], duration: 660 },
  { frames: [{ transform: "none" }, { transform: "rotate(-11deg)" }, { transform: "rotate(9deg)" }, { transform: "rotate(-6deg)" }, { transform: "none" }], duration: 560 },
  { frames: [{ transform: "none" }, { transform: "scale(1.16, .85)" }, { transform: "scale(.94, 1.07)" }, { transform: "none" }], duration: 500 },
  { frames: [{ transform: "none" }, { transform: "translateY(7px) rotate(9deg) scaleY(.9)" }, { transform: "none" }], duration: 580 },
];

const roadmapItems = [
  { id: "product-ui", title: "사용자 흐름과 화면", detail: "기획의 조건과 예외를 화면 동작으로 풀고, Figma 시안과 기존 기능을 비교해 빠진 흐름을 채웁니다.", tags: ["React", "Next.js", "UI architecture"] },
  { id: "api-contract", title: "API 계약과 데이터 연결", detail: "OpenAPI 계약을 읽어 타입과 검증 기준을 세우고, BFF부터 화면까지 응답 흐름을 연결합니다.", tags: ["OpenAPI", "Zod", "BFF"] },
  { id: "modernization", title: "레거시 정리와 마이그레이션", detail: "오래된 런타임과 화면 구조를 파악해 공통 컴포넌트를 정리하고 Next.js 기반 구조로 옮깁니다.", tags: ["Migration", "Design system", "Next.js"] },
  { id: "ai-delivery", title: "AI 개발 흐름 설계", detail: "요구 분석·구현·독립 리뷰·검증을 나누고, 각 단계의 입력과 완료 기준을 직접 정합니다.", tags: ["LLM", "Agents", "Harness"] },
  { id: "quality-ops", title: "품질 확인과 운영 개선", detail: "변경 범위에 맞춰 테스트하고 실제 운영 신호를 살펴, 발견한 문제를 수정과 재검증까지 이어갑니다.", tags: ["Playwright", "Grafana", "Lighthouse"] },
] as const;

function getAccentStyles(accent: string): CSSProperties | undefined {
  if (!accent) return;
  const channels = [1, 3, 5].map((index) => {
    const value = Number.parseInt(accent.slice(index, index + 2), 16) / 255;
    return value <= .04045 ? value / 12.92 : ((value + .055) / 1.055) ** 2.4;
  });
  const luminance = channels[0] * .2126 + channels[1] * .7152 + channels[2] * .0722;
  return { "--portfolio-accent": accent, "--portfolio-accent-text": luminance >= .179 ? "#000" : "#fff" } as CSSProperties;
}

export function LabDashboard({ aiCustomization, aiImages }: { aiCustomization: boolean; aiImages: boolean }) {
  const [project, setProject] = useState<CreateRunInput["project"]>(defaultProject);
  const [request, setRequest] = useState(sampleProjects[defaultProject].request);
  const [result, setResult] = useState<RunResponse | null>(null);
  const reviewOutputRef = useRef<HTMLElement>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [checkedRoadmap, setCheckedRoadmap] = useState<Set<string>>(() => new Set());
  const [showPortraitVideo, setShowPortraitVideo] = useState(false);
  const [appearance, setAppearance] = useState(defaultAppearance);
  const portraitMotionEnabled = showPortraitVideo && !appearance.still;
  const [portraitVideoFailed, setPortraitVideoFailed] = useState(false);
  const portraitStageRef = useRef<HTMLDivElement>(null);
  const portraitFollowRef = useRef<HTMLDivElement>(null);
  const portraitFrameRef = useRef<HTMLDivElement>(null);
  const portraitGuideRef = useRef<HTMLElement>(null);
  const portraitButtonRef = useRef<HTMLButtonElement>(null);
  const [guideOpen, setGuideOpen] = useState(false);
  const [guideMessageVisible, setGuideMessageVisible] = useState(false);
  const [guideImage, setGuideImage] = useState("");
  const [guideStatus, setGuideStatus] = useState<{ section: GuideSection | null; sleepy: boolean }>({ section: null, sleepy: false });
  const [workTour, setWorkTour] = useState<WorkTour | null>(null);
  const portraitReactionRef = useRef({ index: 0, animation: null as Animation | null });
  const stackRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const stack = stackRef.current;
    if (!stack || typeof IntersectionObserver === "undefined") return;

    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      const icons = Array.from(stack.querySelectorAll<HTMLElement>(".stack-icon"));
      for (let index = icons.length - 1; index > 0; index--) {
        const randomIndex = Math.floor(Math.random() * (index + 1));
        [icons[index], icons[randomIndex]] = [icons[randomIndex], icons[index]];
      }
      icons.forEach((icon, index) => {
        icon.style.setProperty("--stack-hop-delay", `${index * 360}ms`);
      });
      stack.dataset.entered = "true";
      observer.disconnect();
    });
    observer.observe(stack);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const motion = window.matchMedia("(prefers-reduced-motion: no-preference)");
    function syncPortraitMotion() {
      setShowPortraitVideo(motion.matches);
    }

    syncPortraitMotion();
    motion.addEventListener("change", syncPortraitMotion);
    return () => motion.removeEventListener("change", syncPortraitMotion);
  }, []);

  useEffect(() => {
    const stage = portraitStageRef.current;
    const portrait = portraitFollowRef.current;
    if (!stage || !portrait) return;
    const motion = window.matchMedia("(prefers-reduced-motion: no-preference)");
    let frame: number | null = null;

    function updatePortraitPosition() {
      frame = null;
      if (!stage || !portrait) return;
      const bounds = stage.getBoundingClientRect();
      const start = 28;
      const progress = motion.matches && !appearance.still
        ? Math.max(0, Math.min(1, (start - bounds.top) / (bounds.height * .72)))
        : Number(bounds.bottom <= 0);
      stage.toggleAttribute("data-portrait-docked", progress > 0);
      if (!progress) return;

      const eased = progress * progress * (3 - 2 * progress);
      const size = Math.max(58, Math.min(82, window.innerWidth * .08));
      const startX = bounds.left + bounds.width / 2;
      const startY = start + bounds.height / 2;
      const endX = document.documentElement.clientWidth - 16 - size / 2;
      const endY = window.innerHeight - 16 - size / 2;
      stage.style.setProperty("--portrait-flight-x", `${startX + (endX - startX) * eased}px`);
      stage.style.setProperty("--portrait-flight-y", `${startY + (endY - startY) * eased}px`);
      stage.style.setProperty("--portrait-flight-progress", String(eased));
      stage.style.setProperty("--portrait-flight-scale", String(1 + (size / portrait.offsetWidth - 1) * eased));
    }

    function schedulePortraitPosition() {
      frame ??= window.requestAnimationFrame(updatePortraitPosition);
    }

    updatePortraitPosition();
    window.addEventListener("scroll", schedulePortraitPosition, { passive: true });
    window.addEventListener("resize", schedulePortraitPosition);
    motion.addEventListener("change", schedulePortraitPosition);
    return () => {
      if (frame !== null) window.cancelAnimationFrame(frame);
      window.removeEventListener("scroll", schedulePortraitPosition);
      window.removeEventListener("resize", schedulePortraitPosition);
      motion.removeEventListener("change", schedulePortraitPosition);
    };
  }, [appearance.still]);

  useEffect(() => {
    if (!portraitMotionEnabled) return;
    const stage = portraitStageRef.current;
    if (!stage) return;
    const target = stage;
    const portraitReaction = portraitReactionRef.current;

    function followPortraitPointer(event: PointerEvent) {
      if (event.pointerType !== "mouse") return;
      const docked = target.hasAttribute("data-portrait-docked");
      const bounds = (docked ? portraitFollowRef.current ?? target : target).getBoundingClientRect();
      const x = event.clientX - bounds.left - bounds.width / 2;
      const y = event.clientY - bounds.top - bounds.height / 2;
      const distance = Math.max(bounds.width * .43, Math.hypot(x, y));
      target.style.setProperty("--portrait-x", `${x / distance * (docked ? 4 : 13)}px`);
      target.style.setProperty("--portrait-y", `${y / distance * (docked ? 3 : 9)}px`);
      target.style.setProperty("--portrait-tilt", `${x / distance * 5}deg`);
    }

    function resetPortraitPointer() {
      target.style.removeProperty("--portrait-x");
      target.style.removeProperty("--portrait-y");
      target.style.removeProperty("--portrait-tilt");
    }

    window.addEventListener("pointermove", followPortraitPointer, { passive: true });
    window.addEventListener("blur", resetPortraitPointer);
    document.documentElement.addEventListener("pointerleave", resetPortraitPointer);
    return () => {
      window.removeEventListener("pointermove", followPortraitPointer);
      window.removeEventListener("blur", resetPortraitPointer);
      document.documentElement.removeEventListener("pointerleave", resetPortraitPointer);
      resetPortraitPointer();
      portraitReaction.animation?.cancel();
    };
  }, [portraitMotionEnabled]);

  function reactToPortraitClick() {
    const frame = portraitFrameRef.current;
    if (!frame || !portraitMotionEnabled) return;
    const state = portraitReactionRef.current;
    const docked = portraitStageRef.current?.hasAttribute("data-portrait-docked");
    const reaction = docked || guideImage ? portraitReactions[0] : portraitReactions[state.index];
    state.index = (state.index + 1) % portraitReactions.length;
    state.animation?.cancel();
    state.animation = frame.animate(reaction.frames, { duration: reaction.duration, easing: "ease-in-out" });
  }

  useEffect(() => () => { if (guideImage) URL.revokeObjectURL(guideImage); }, [guideImage]);

  useEffect(() => {
    const button = portraitButtonRef.current;
    const sections = guideSectionIds.map((id) => ({ id, element: document.getElementById(id) }));
    let current: GuideSection | null = null;
    let idleTimer: number | undefined;
    let messageTimer: number | undefined;
    let frame: number | undefined;

    function wakeGuide() {
      window.clearTimeout(idleTimer);
      window.clearTimeout(messageTimer);
      setGuideMessageVisible(true);
      setGuideStatus({ section: current, sleepy: false });
      messageTimer = window.setTimeout(() => setGuideMessageVisible(false), 4_000);
      if (current && current !== "approach") {
        idleTimer = window.setTimeout(() => setGuideStatus({ section: current, sleepy: true }), 12_000);
      }
    }

    function detectSection() {
      frame = undefined;
      const next = sections.find(({ element }) => element && element.getBoundingClientRect().top <= window.innerHeight * .55)?.id ?? null;
      if (next === current) return;
      current = next;
      wakeGuide();
    }

    function scheduleSectionCheck() {
      frame ??= window.requestAnimationFrame(detectSection);
    }

    detectSection();
    window.addEventListener("scroll", scheduleSectionCheck, { passive: true });
    window.addEventListener("resize", scheduleSectionCheck);
    button?.addEventListener("click", wakeGuide);
    return () => {
      if (frame !== undefined) window.cancelAnimationFrame(frame);
      window.clearTimeout(idleTimer);
      window.clearTimeout(messageTimer);
      window.removeEventListener("scroll", scheduleSectionCheck);
      window.removeEventListener("resize", scheduleSectionCheck);
      button?.removeEventListener("click", wakeGuide);
    };
  }, []);

  useEffect(() => {
    const stage = portraitStageRef.current;
    const targets = ["#portfolio-home .footer", "#lab", "#work-preview"]
      .map((selector) => document.querySelector<HTMLElement>(selector))
      .filter((element): element is HTMLElement => Boolean(element));
    if (!stage || !targets.length || !("IntersectionObserver" in window)) return;
    const visibleTargets = new Set<Element>();
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) visibleTargets.add(entry.target);
        else visibleTargets.delete(entry.target);
      });
      stage.toggleAttribute("data-portrait-obstructed", visibleTargets.size > 0);
    }, { threshold: 0.03 });
    targets.forEach((target) => observer.observe(target));
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!guideOpen) return;

    function closeOutside(event: PointerEvent) {
      if (event.target instanceof Node
        && !portraitGuideRef.current?.contains(event.target)
        && !portraitButtonRef.current?.contains(event.target)) setGuideOpen(false);
    }

    function closeOnEscape(event: KeyboardEvent) {
      if (event.key !== "Escape") return;
      setGuideOpen(false);
      portraitButtonRef.current?.focus({ preventScroll: true });
    }

    document.addEventListener("pointerdown", closeOutside);
    document.addEventListener("keydown", closeOnEscape);
    return () => {
      document.removeEventListener("pointerdown", closeOutside);
      document.removeEventListener("keydown", closeOnEscape);
    };
  }, [guideOpen]);

  useEffect(() => {
    const section = document.querySelector<HTMLElement>("#roadmap");
    const steps = section?.querySelectorAll<HTMLElement>("[data-roadmap-step]");
    if (!steps?.length || !("IntersectionObserver" in window)) return;

    const observer = new IntersectionObserver((entries) => {
      const newlyChecked = entries
        .filter((entry) => entry.isIntersecting)
        .map((entry) => (entry.target as HTMLElement).dataset.roadmapStep)
        .filter((id): id is string => Boolean(id));
      if (newlyChecked.length) {
        setCheckedRoadmap((current) => {
          const next = new Set(current);
          newlyChecked.forEach((id) => next.add(id));
          return next;
        });
      }
    }, { rootMargin: "0px 0px -18% 0px", threshold: 0.2 });

    steps.forEach((step) => observer.observe(step));
    return () => observer.disconnect();
  }, []);

  async function runDemo() {
    setBusy(true);
    setError("");
    setResult(null);
    try {
      const response = await fetch("/api/runs", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ project, request }),
      });
      const payload = (await response.json()) as RunResponse | { error?: string };
      if (!response.ok) throw new Error("error" in payload ? payload.error : "실행에 실패했습니다.");
      setResult(payload as RunResponse);
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "요청을 처리하지 못했습니다.");
    } finally {
      setBusy(false);
    }
  }

  useEffect(() => {
    const output = reviewOutputRef.current;
    if (!result || !output) return;
    const top = output.getBoundingClientRect().top;
    if (top < 0 || top > window.innerHeight - 150) {
      output.scrollIntoView({
        block: "start",
        behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth",
      });
    }
  }, [result]);

  const resultById = new Map(result?.stages.map((stage) => [stage.id, stage]));

  return (
    <main id="portfolio-home" data-portfolio-palette={appearance.palette} data-portfolio-font={appearance.font}
      data-portfolio-layout={appearance.layout} data-portfolio-density={appearance.density}
      data-portrait-still={appearance.still || undefined} data-custom-text={Boolean(appearance.textColor) || undefined} style={{
        ...getAccentStyles(appearance.accent),
        "--portfolio-text": appearance.textColor || undefined,
      } as CSSProperties}>
      <PortfolioHeader current="home" />

      <section className="hero wrap" id="about">
        <div className="hero-copy">
          <p className="eyebrow"><span>01</span> 17 YEARS IN FRONTEND</p>
          <h1>{appearance.headline || <>{portfolioCopy.headlineStart}<br /><em>{portfolioCopy.headlineEnd}</em></>}</h1>
          <p className="hero-lead">{appearance.intro || portfolioCopy.intro}</p>
          <div className="hero-actions">
            <a className="button button-primary" href="#projects">대표 작업 보기 <span aria-hidden="true">↓</span></a>
            <a className="button button-quiet" href="#lab">{aiCustomization ? "AI로 포트폴리오 꾸미기" : "프롬프트 데모 보기"} <span aria-hidden="true">↓</span></a>
          </div>
          <div className="hero-footnote"><span className="pulse" /> FRONTEND ARCHITECTURE <span className="divider" /> AI-ASSISTED DELIVERY</div>
        </div>
        <div className="hero-art" ref={portraitStageRef} aria-label="프로필 캐릭터와 경력"
          data-guide-sleepy={guideStatus.sleepy || undefined}>
          <div className="profile-halo halo-one" /><div className="profile-halo halo-two" />
          <span className="profile-stamp stamp-years">17<small>YEARS</small></span>
          <span className="profile-stamp stamp-role">FRONTEND<br />ENGINEER</span>
          <div className="portrait-flight"><div className="portrait-follow" ref={portraitFollowRef}>
            <div className="portrait-frame" ref={portraitFrameRef}>
              <Image src={guideImage || `${siteBasePath}/profile-avatar.png`} alt={guideImage ? "직접 만든 가이드 캐릭터" : "이승제 GitHub 프로필 이미지"}
                width={240} height={240} unoptimized={Boolean(guideImage)} priority={!guideImage} />
              {portraitMotionEnabled && !guideImage && !guideStatus.sleepy && !portraitVideoFailed && (
                <video
                  className="portrait-video"
                  src={`${siteBasePath}/profile-motion.mp4`}
                  poster={`${siteBasePath}/profile-avatar.png`}
                  autoPlay
                  loop
                  muted
                  playsInline
                  aria-hidden="true"
                  onError={() => setPortraitVideoFailed(true)}
                />
              )}
              <button ref={portraitButtonRef} className="portrait-react" type="button" aria-label="캐릭터의 포트폴리오 안내"
                aria-expanded={guideOpen} aria-controls={guideOpen ? "portrait-guide" : undefined}
                onClick={() => {
                  setGuideOpen(!guideOpen);
                  reactToPortraitClick();
                }} />
            </div>
          </div></div>
          {!guideOpen && guideStatus.section && guideMessageVisible && (
            <p className="portrait-guide-message" role="status" key={guideStatus.section}>
              {guideStatus.sleepy ? "잠깐 졸고 있어요. 누르면 깨어나요!" : guideMessages[guideStatus.section]}
            </p>
          )}
          {guideStatus.sleepy && <span className="portrait-guide-zzz" aria-hidden="true">Zzz</span>}
          {guideStatus.section === "approach" && (
            <span className="portrait-guide-confetti" aria-hidden="true"><i /><i /><i /><i /><i /><i /></span>
          )}
          {guideOpen && (
            <nav className="portrait-guide" id="portrait-guide" ref={portraitGuideRef} aria-label="캐릭터 안내">
              <p>어떤 작업부터 볼까요?</p>
              {workTourOptions.map(({ id, tourLabel }) => (
                <a className="portrait-tour-choice" href="#work-preview" key={id} onClick={() => {
                  setWorkTour({ start: id, step: 0, autoplay: !window.matchMedia("(prefers-reduced-motion: reduce)").matches });
                  setGuideOpen(false);
                }}>{tourLabel} <span aria-hidden="true">→</span></a>
              ))}
              <a href="#lab" onClick={() => setGuideOpen(false)}>캐릭터 만들기·페이지 꾸미기</a>
              {!isStaticPortfolio && <a href="#delivery-review" onClick={() => setGuideOpen(false)}>개발 요청을 AI로 검토하기</a>}
              <button type="button" aria-label="캐릭터 안내 닫기" onClick={() => {
                setGuideOpen(false);
                portraitButtonRef.current?.focus({ preventScroll: true });
              }}>×</button>
            </nav>
          )}
          <div className="portrait-caption"><strong>이승제</strong><span>캐릭터를 누르면 작업을 소개해요</span></div>
        </div>
      </section>

      <section className="proof-strip wrap" aria-label="프로젝트 요약">
        <div><span className="proof-label">01 / MIGRATION</span><strong>레거시 화면 11개</strong><small>Next.js 모노레포 통합</small></div>
        <div><span className="proof-label">02 / API</span><strong>v2 API 약 110개</strong><small>BFF 전환 · 담당 범위 직접 호출 0건</small></div>
        <div><span className="proof-label">03 / DELIVERY</span><strong>8.3h → 3.3h</strong><small>담당 FE 일감 평균 · 1~11월 전년 동기 · 검토 포함</small></div>
        <div className="proof-note">구조를 정하고, 구현을 나누고,<br />완료 기준과 검증 결과까지 확인합니다</div>
      </section>

      <section className="roadmap-section wrap" id="roadmap" aria-labelledby="roadmap-title">
        <div className="section-heading roadmap-heading">
          <div><p className="eyebrow"><span>02</span> CAPABILITY ROADMAP</p><h2 id="roadmap-title">어디까지 만들 수 있는지,<br />작업으로 보여드립니다.</h2></div>
          <p>스크롤을 따라가며 실제로 다뤄 온 개발 범위를 확인해 보세요.<br />각 단계가 화면에 들어오면 체크됩니다.</p>
        </div>
        <div className="roadmap-board">
          <aside className="roadmap-summary">
            <span className="roadmap-kicker">FROM INTERFACE TO DELIVERY</span>
            <strong><span>{checkedRoadmap.size.toString().padStart(2, "0")}</span> / {roadmapItems.length.toString().padStart(2, "0")}</strong>
            <p>스크롤로 확인한 역량</p>
            <div className="roadmap-meter" role="progressbar" aria-label="로드맵 확인 진행률" aria-valuemin={0} aria-valuemax={roadmapItems.length} aria-valuenow={checkedRoadmap.size}>
              <span style={{ width: `${(checkedRoadmap.size / roadmapItems.length) * 100}%` }} />
            </div>
            <small>기획 이해부터 구현, 검증과 운영까지</small>
          </aside>
          <ol className="roadmap-list">
            {roadmapItems.map((item, index) => {
              const checked = checkedRoadmap.has(item.id);
              return <li className={`roadmap-step${checked ? " is-checked" : ""}`} data-roadmap-step={item.id} data-testid={`roadmap-step-${item.id}`} key={item.id}>
                <span className="roadmap-check" aria-label={checked ? "확인 완료" : "스크롤하여 확인"}>{checked ? "✓" : String(index + 1).padStart(2, "0")}</span>
                <div className="roadmap-step-copy"><div className="roadmap-step-title"><h3>{item.title}</h3><span>{checked ? "CHECKED" : "IN SCOPE"}</span></div><p>{item.detail}</p><div className="roadmap-tags">{item.tags.map((tag) => <span key={tag}>{tag}</span>)}</div></div>
              </li>;
            })}
          </ol>
        </div>
      </section>

      <section className="stack-section wrap" id="stack" aria-labelledby="stack-title">
        <div className="section-heading stack-heading">
          <div><p className="eyebrow"><span>03</span> STACK</p><h2 id="stack-title">손에 익은 도구들</h2></div>
          <p>실제 프로젝트와 데모에서 사용한 기술입니다.</p>
        </div>
        <div className="stack-groups" ref={stackRef}>
          {stackGroups.map((group) => <section className="stack-group" aria-label={group.label} key={group.label}>
            <p className="stack-group-label">{group.label}</p>
            <ul className="stack-items">
              {group.items.map((item) => <li className="stack-item" key={item.name} tabIndex={0}>
                <span className="stack-icon" aria-hidden="true">
                  {typeof item.icon === "string"
                    ? <svg viewBox="0 0 32 32" focusable="false"><rect x="3" y="5" width="26" height="22" rx="4" /><path d="M4 11h24M10 8h.01M14 8h.01M12 17h8M12 21h5" /></svg>
                    : <svg viewBox="0 0 24 24" focusable="false" style={{ color: `#${item.icon.hex}` }}><path fill="currentColor" d={item.icon.path} /></svg>}
                </span>
                <span className="stack-name">{item.name}</span>
                <span className="stack-description">{item.description}</span>
              </li>)}
            </ul>
          </section>)}
        </div>
        <p className="stack-brand-note">각 로고는 해당 기술을 식별하기 위한 용도로 표시했습니다.</p>
      </section>

      <SelectedWork tour={workTour} onTourChange={setWorkTour} />

      <CharacterPreviewLab appearance={appearance} aiEnabled={aiCustomization} aiImages={aiImages} hasCustomGuide={Boolean(guideImage)}
        onGuideImageChange={(image) => setGuideImage(image ? URL.createObjectURL(image) : "")} onAppearanceChange={(changes) => {
        setAppearance((current) => ({ ...current, ...changes }));
      }} />
      {!isStaticPortfolio && <section className="lab-section wrap" id="delivery-review">
        <div className="section-heading">
          <div><p className="eyebrow"><span>05</span> INTERACTIVE DEMO</p><h2>AI Delivery Lab</h2></div>
          <p>{aiCustomization
            ? "개발 요청을 입력하면 연결된 AI가 작업 계획, 독립 리뷰, 테스트 항목을 한국어로 작성합니다."
            : "가상의 요청을 넣고 단계별 분석·리뷰 예시를 확인해 보세요."}</p>
        </div>

        <div className="console-grid">
          <section className="console-card request-card" aria-labelledby="request-title">
            <div className="card-topline"><span className="mono-label">01 / REQUEST</span><span className="small-chip">INPUT</span></div>
            <h3 id="request-title">작업 요청</h3>
            <label className="field-label" htmlFor="project-select">샘플 프로젝트</label>
            <select id="project-select" value={project} disabled={busy} onChange={(event) => {
              const selected = event.target.value as CreateRunInput["project"];
              setProject(selected);
              setRequest(sampleProjects[selected].request);
              setResult(null);
              setError("");
            }}>
              {Object.entries(sampleProjects).map(([id, sample]) => <option key={id} value={id}>{sample.label}</option>)}
            </select>
            <label className="field-label" htmlFor="request-input">요구사항</label>
            <textarea id="request-input" aria-describedby="request-hint" value={request} onChange={(event) => setRequest(event.target.value)} maxLength={1200} disabled={busy} />
            <div className="input-meta"><span id="request-hint">{request.trim().length < 12 ? "요구사항을 12자 이상 입력해 주세요" : "데모 입력은 저장되지 않습니다"}</span><span>{request.length}/1200</span></div>
            <button className="button button-run" onClick={runDemo} disabled={busy || request.trim().length < 12}>
              {busy ? <><span className="spinner" /> 분석 중</> : <>파이프라인 실행 <span aria-hidden="true">→</span></>}
            </button>
            {error && <p className="error-message" role="alert">{error}</p>}
          </section>

          <section className="console-card pipeline-card" aria-labelledby="pipeline-title">
            <div className="card-topline"><span className="mono-label">02 / PIPELINE</span><span className="live-tag"><i /> {busy ? "RUNNING" : result ? (result.status === "complete" ? "COMPLETE" : "NEEDS REVIEW") : "READY"}</span></div>
            <h3 id="pipeline-title">검증 흐름</h3>
            <ol className="pipeline-list">
              {stageOrder.map((stage) => {
                const state = resultById.get(stage.id);
                return <li className={state ? `stage-${state.status}` : ""} key={stage.id}>
                  <span className="stage-number">{stage.icon}</span>
                  <span className="stage-copy"><strong>{stage.title}</strong><small>{state?.detail ?? stage.caption}</small></span>
                  <span className="stage-state">{state ? (state.status === "not-run" ? "계획" : state.status === "needs-attention" ? "확인" : "완료") : "대기"}</span>
                </li>;
              })}
            </ol>
            <div className="pipeline-foot"><span>실행 정책</span><strong>사람 승인 전 코드·배포 변경 없음</strong></div>
          </section>

          <section className="console-card output-card" ref={reviewOutputRef} aria-labelledby="output-title" aria-live="polite">
            <div className="card-topline"><span className="mono-label">03 / REVIEW OUTPUT</span><span className="small-chip">{result?.provider === "openai-compatible" ? "LLM" : "샘플"}</span></div>
            <h3 id="output-title">독립 리뷰</h3>
            {result ? <>
              <div className={`review-banner ${result.status}`}><span className="review-symbol">{result.status === "complete" ? "✓" : "!"}</span><div><strong>{result.status === "complete" ? "진행 준비" : "확인 후 진행"}</strong><small>{result.provider === "demo" ? "샘플 리뷰 결과" : "연결된 모델 결과"}</small></div></div>
              <ul className="finding-list">{result.stages.find((stage) => stage.id === "review")?.items.map((item) => <li key={item}>{item}</li>)}</ul>
              <p className="execution-note">{result.executionNote}</p>
            </> : <div className="empty-review"><span className="empty-orbit">◎</span><strong>아직 결과가 없습니다</strong><p>요청을 입력하고 파이프라인을 실행하세요.</p></div>}
          </section>
        </div>

        {result && <section className="run-report" aria-label="파이프라인 실행 결과">
          <div className="report-heading"><div><p className="eyebrow"><span>RUN {result.id.slice(0, 8).toUpperCase()}</span></p><h3>검토 기록</h3></div><time>{new Date(result.createdAt).toLocaleString("ko-KR", { dateStyle: "medium", timeStyle: "short" })}</time></div>
          <div className="report-stages">{result.stages.map((stage) => <article className="report-stage" key={stage.id}><div className="report-stage-head"><span>{stage.title}</span><b className={`tag-${stage.status}`}>{stage.status === "not-run" ? "계획 작성" : stage.status === "needs-attention" ? "확인 필요" : "완료"}</b></div><p>{stage.detail}</p>{stage.items.length > 0 && <ul>{stage.items.map((item) => <li key={item}>{item}</li>)}</ul>}</article>)}</div>
        </section>}
      </section>}

      <section className="approach-section wrap" id="approach">
        <div className="section-heading">
          <div><p className="eyebrow"><span>06</span> ENGINEERING APPROACH</p><h2>AI를 붙이는 곳보다,<br />경계를 설계합니다.</h2></div>
          <p>요구 분석과 반복 작업은 위임할 수 있어도, 범위와 완료 기준은 사람이 정합니다. 리뷰와 검증은 구현 세션과 분리해 편향을 줄입니다.</p>
        </div>
        <div className="principles-grid">
          <article><span className="principle-index">A / 01</span><h3>작업을 작게 나눕니다</h3><p>요구사항을 구현·리뷰·검증 단위로 나눠 각 단계가 확인할 결과를 분명히 합니다.</p><span className="principle-mark">↗</span></article>
          <article><span className="principle-index">A / 02</span><h3>검증 기준을 먼저 둡니다</h3><p>기획 조건, API 계약, 변경 파일과 회귀 범위를 기준으로 결과를 점검합니다.</p><span className="principle-mark">⌁</span></article>
          <article><span className="principle-index">A / 03</span><h3>실행 권한은 분리합니다</h3><p>데모는 결과를 제안하고 기록합니다. 코드 수정과 배포는 사람의 승인 영역으로 둡니다.</p><span className="principle-mark">⊙</span></article>
        </div>
      </section>

      <footer className="footer wrap"><Link className="brand" href="/"><span className="brand-mark">SL</span><span className="brand-name">SEUNGJE LEE</span></Link><span>Built with Next.js · TypeScript · a little curiosity</span><Link href="https://github.com/leeseungje" target="_blank" rel="noreferrer">GitHub profile ↗</Link></footer>
    </main>
  );
}
