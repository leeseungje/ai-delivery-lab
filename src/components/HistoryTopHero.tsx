"use client";

import { useEffect, useMemo, useRef, useState, type CSSProperties } from "react";
import Link from "next/link";
import styles from "./history-top-hero.module.css";

type Season = "spring" | "summer" | "autumn" | "winter";
type Daypart = "morning" | "day" | "evening" | "night";

const seasons: Season[] = ["spring", "summer", "autumn", "winter"];
const labels: Record<Season, string> = { spring: "봄 · SPRING", summer: "여름 · SUMMER", autumn: "가을 · AUTUMN", winter: "겨울 · WINTER" };
const dayparts: Record<Season, Daypart> = { spring: "morning", summer: "day", autumn: "evening", winter: "night" };
const daypartText: Record<Daypart, string> = { morning: "아침", day: "낮", evening: "저녁", night: "밤" };
const backgrounds: Record<Season, string> = {
  spring: "ref-bg-spring-morning.webp",
  summer: "ref-bg-summer-day.webp",
  autumn: "ref-bg-autumn-evening.webp",
  winter: "ref-bg-winter-night.webp",
};
const basePath = process.env.NEXT_PUBLIC_BASE_PATH ?? "";
const PERSON_FRAME = 198;
const PERSON_BOX_HEIGHT = 198;
const DOG_FRAME = 128;
const DOG_BOX_HEIGHT = 84;

export default function HistoryTopHero() {
  const heroRef = useRef<HTMLElement>(null);
  const [seasonIndex, setSeasonIndex] = useState(0);
  const [walkerTop, setWalkerTop] = useState<number | null>(null);
  const [walkerLeft, setWalkerLeft] = useState<number | null>(null);
  const [walkerScale, setWalkerScale] = useState(1);
  const [dogTop, setDogTop] = useState<number | null>(null);
  const [dogVisible, setDogVisible] = useState(true);
  const [arrivalEnabled, setArrivalEnabled] = useState(false);
  const [mobileLayout, setMobileLayout] = useState(false);
  const personHeight = mobileLayout ? 168 : PERSON_BOX_HEIGHT;
  const dogHeight = mobileLayout ? 63 : DOG_BOX_HEIGHT;
  const season = seasons[seasonIndex];
  const daypart = dayparts[season];
  const particles = useMemo(() => Array.from({ length: 36 }, (_, i) => ({
    left: (i * 37) % 100,
    delay: (i % 12) * 0.7,
    duration: 6 + (i % 5),
    size: 5 + (i % 4) * 2,
    drift: ((i % 7) - 3) * 18,
  })), []);

  useEffect(() => {
    const timer = window.setInterval(() => setSeasonIndex((value) => (value + 1) % seasons.length), 6500);
    return () => window.clearInterval(timer);
  }, []);

  useEffect(() => {
    let initialPosition = true;
    const updatePositions = () => {
      const hero = heroRef.current;
      if (!hero) return;
      const heroTop = hero.getBoundingClientRect().top + window.scrollY;
      const heroHeight = hero.offsetHeight;
      const mobile = window.innerWidth <= 720;
      const currentPersonHeight = mobile ? 168 : PERSON_BOX_HEIGHT;
      const currentDogHeight = mobile ? 63 : DOG_BOX_HEIGHT;
      // Keep both characters on the same ground line; the dog remains the position anchor.
      const startDogTop = heroTop + heroHeight * (mobile ? 0.9 : 0.91) - currentDogHeight;
      const personWidth = mobile ? 112 : 132;
      const dogWidth = mobile ? 96 : 128;
      const dogRight = mobile ? 16 : Math.max(24, Math.min(72, window.innerWidth * 0.05));
      const gap = Math.max(18, Math.min(88, window.innerWidth * 0.06));
      const startPersonLeft = window.innerWidth - dogRight - dogWidth - gap - personWidth;
      const startPersonTop = startDogTop + currentDogHeight - currentPersonHeight - 1;
      setMobileLayout(mobile);
      const progress = Math.max(0, Math.min(1, (window.scrollY - heroTop) / heroHeight));
      if (initialPosition) {
        setArrivalEnabled(window.scrollY <= heroTop + 8);
        initialPosition = false;
      }
      const scene = document.querySelector<HTMLElement>("[data-career-scene]");
      const sceneRect = scene?.getBoundingClientRect();
      const targetScale = mobile ? 1.05 : 1.2;
      const targetLeft = sceneRect
        ? sceneRect.left + sceneRect.width / 2 - (personWidth * targetScale) / 2
        : startPersonLeft;
      const targetTop = sceneRect
        ? sceneRect.bottom - sceneRect.height * 0.05 - currentPersonHeight * targetScale
        : startPersonTop;
      const eased = progress * progress * (3 - 2 * progress);
      setWalkerLeft(startPersonLeft + (targetLeft - startPersonLeft) * eased);
      setWalkerTop(startPersonTop + (targetTop - startPersonTop) * eased);
      setWalkerScale(1 + (targetScale - 1) * eased);
      setDogTop(startDogTop);
      setDogVisible(progress < 0.04);
    };
    updatePositions();
    window.addEventListener("scroll", updatePositions, { passive: true });
    window.addEventListener("resize", updatePositions);
    return () => {
      window.removeEventListener("scroll", updatePositions);
      window.removeEventListener("resize", updatePositions);
    };
  }, []);

  const sunPositions: Record<Daypart, CSSProperties> = {
    morning: { left: "12%", top: "34%", opacity: 1 },
    day: { left: "50%", top: "10%", opacity: 1 },
    evening: { left: "84%", top: "36%", opacity: 1 },
    night: { left: "84%", top: "60%", opacity: 0 },
  };
  const particleStyle = (particle: (typeof particles)[number]): CSSProperties => ({
    top: "-4%", left: `${particle.left}%`, width: particle.size,
    height: season === "autumn" ? particle.size * 0.7 : particle.size,
    animationDelay: `${particle.delay}s`, animationDuration: `${particle.duration}s`,
    ["--drift" as string]: `${particle.drift}px`,
  });

  return (
    <>
      <section ref={heroRef} className={styles.hero} aria-label="걸어온 시간" data-season={season} data-daypart={daypart}>
        <div className={styles.painting} aria-hidden="true">
          {seasons.map((item) => (
            <div
              key={item}
              className={styles.paintingLayer}
              data-active={item === season}
              style={{ backgroundImage: `url(${basePath}/career-seasons/${backgrounds[item]})` }}
            />
          ))}
        </div>
        <div className={styles.dayWash} aria-hidden="true" />
        <div className={styles.sun} style={sunPositions[daypart]} aria-hidden="true" />
        <div className={styles.moon} aria-hidden="true"><span className={styles.rabbits} /></div>
        <div className={styles.particles} aria-hidden="true">
          {particles.map((particle, index) => <i key={index} className={styles.particle} style={particleStyle(particle)} />)}
        </div>

        <Link className={styles.portfolioBack} href="/">← 포트폴리오</Link>

        <div className={styles.titlePanel}>
          <p className={styles.eyebrow}>SEUNGJE LEE · CAREER HISTORY</p>
          <h1>걸어온 시간이 지금의 나를 만들었습니다</h1>
          <p className={styles.subtitle}>계절이 바뀌는 길을 따라, 2009년부터 지금까지의 경력을 걸어갑니다.</p>
          <p className={styles.seasonNow}>{labels[season]} · {daypartText[daypart]}</p>
        </div>

        <nav className={styles.pagination} aria-label="계절 선택">
          {seasons.map((item, index) => (
            <button key={item} type="button" className={styles.dot} aria-label={labels[item]} aria-current={index === seasonIndex ? "true" : "false"} onClick={() => setSeasonIndex(index)} />
          ))}
          <span className={styles.pageLabel}>{seasonIndex + 1} / 4 · {labels[season]}</span>
        </nav>
      </section>

      <div className={styles.personShadow} aria-hidden="true" style={{ left: walkerLeft === null ? undefined : walkerLeft + 18 * walkerScale, top: walkerTop === null ? undefined : walkerTop + personHeight - 8, visibility: walkerTop === null ? "hidden" : "visible", transform: `scale(${walkerScale})` }} />
      <div className={styles.person} data-enter={arrivalEnabled} style={{ left: walkerLeft ?? undefined, right: "auto", top: walkerTop ?? undefined, visibility: walkerTop === null ? "hidden" : "visible", transform: `scale(${walkerScale})`, transformOrigin: "bottom center" }} aria-hidden="true">
        <span className={styles.personSprite} style={{ backgroundImage: `url(${basePath}/career-seasons/walk8-${season}.png)` }} />
      </div>
      <div className={styles.dogShadow} aria-hidden="true" style={{ top: dogTop === null ? undefined : dogTop + dogHeight - 7, visibility: dogTop === null ? "hidden" : "visible", opacity: dogVisible ? 1 : 0 }} />
      <div className={styles.dog} data-enter={arrivalEnabled} style={{ top: dogTop ?? undefined, visibility: dogTop === null ? "hidden" : "visible", opacity: dogVisible ? 1 : 0 }} aria-hidden="true">
        <span className={styles.dogSprite} style={{ backgroundImage: `url(${basePath}/career-seasons/dog-follow-walk8.png)` }} />
      </div>
    </>
  );
}
