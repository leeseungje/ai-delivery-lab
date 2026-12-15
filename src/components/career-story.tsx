"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { careerEntries, getSeason, seasonLabels, type Season } from "@/data/career";
import HistoryTopHero from "./HistoryTopHero";
import { PortfolioHeader } from "./portfolio-header";
import styles from "./career-story.module.css";

const weatherBits = Array.from({ length: 15 }, (_, index) => ({
  id: index,
  left: `${(index * 37 + 11) % 94}%`,
  delay: `${(index % 6) * -0.9}s`,
  duration: `${5 + (index % 5)}s`,
  size: `${4 + (index % 4)}px`,
}));

const heroTreePositions = [18, 34, 51, 68, 85, 98];
const dayPhases = ["morning", "day", "evening", "night"] as const;
type DayPhase = (typeof dayPhases)[number];
const dayPhaseLabels: Record<DayPhase, string> = { morning: "아침", day: "낮", evening: "저녁", night: "밤" };

function SeasonScene({ season, activeIndex, playing, scrollProgress, dayPhase }: { season: Season; activeIndex: number; playing: boolean; scrollProgress: number; dayPhase: DayPhase }) {
  const meta = seasonLabels[season];

  return (
    <div className={styles.scene} data-career-scene data-season={season} data-time={dayPhase} data-active-index={activeIndex} data-auto-playing={playing}>
      <div className={styles.skyGlow} />
      <div className={styles.weather} aria-hidden="true">
        {weatherBits.map((bit) => <span key={bit.id} className={styles.weatherBit} style={{ left: bit.left, animationDelay: bit.delay, animationDuration: bit.duration, width: bit.size, height: bit.size }} />)}
      </div>
      <div className={styles.sun} aria-hidden="true" />
      <div className={`${styles.cloud} ${styles.cloudOne}`} aria-hidden="true" />
      <div className={`${styles.cloud} ${styles.cloudTwo}`} aria-hidden="true" />
      <div className={styles.sceneryWindow} aria-hidden="true">
        <div className={styles.sceneryTrack} data-testid="career-scenery-track" style={{ transform: `translateX(${scrollProgress * 21}%)` }}>
          {Array.from({ length: 4 }, (_, tileIndex) => (
            <div key={tileIndex} className={styles.sceneryTile} style={{ left: `${tileIndex * 25}%` }}>
              {heroTreePositions.map((left, treeIndex) => (
                <div key={`${tileIndex}-${left}`} className={`${styles.tree} ${(treeIndex + tileIndex) % 3 === 0 ? styles.treeNear : styles.treeFar}`} style={{ left: `${left}%` }}>
                  <i /><span /><b /><em /><small />
                </div>
              ))}
            </div>
          ))}
        </div>
      </div>
      <div className={styles.roadWindow} aria-hidden="true">
        <div className={styles.roadTrack} data-testid="career-road-track">
          <svg className={styles.path} viewBox="0 0 1680 760" preserveAspectRatio="none">
            <path d="M-220 680H1900" fill="none" stroke="rgba(255,255,255,.78)" strokeWidth="112" strokeLinecap="butt" />
            <path d="M-220 680H1900" fill="none" stroke="rgba(111,128,99,.34)" strokeWidth="98" />
            <path className={styles.roadLaneMarks} d="M-220 680H1900" fill="none" stroke="rgba(255,255,255,.82)" strokeWidth="4" strokeDasharray="32 30" />
          </svg>
        </div>
      </div>
      <div className={styles.hills} aria-hidden="true"><span /><span /><span /></div>
      <div className={styles.sceneDog} aria-hidden="true"><span style={{ backgroundImage: `url(${process.env.NEXT_PUBLIC_BASE_PATH ?? ""}/career-seasons/dog-follow-walk8.png)` }} /></div>
      <div className={styles.sceneHeading}>
        <span className={styles.seasonLabel}>{meta.name} · {season.toUpperCase()}</span>
        <strong>{meta.weather}</strong>
        <small>{meta.note}</small>
      </div>
      <div className={styles.sceneFooter}>
        <span>CAREER TRAIL</span>
        <span>{String(activeIndex + 1).padStart(2, "0")} / {String(careerEntries.length).padStart(2, "0")}</span>
      </div>
    </div>
  );
}

export function CareerStory() {
  const [activeIndex, setActiveIndex] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [scrollProgress, setScrollProgress] = useState(0);
  const [dayPhaseIndex, setDayPhaseIndex] = useState(0);
  const activeEntry = careerEntries[activeIndex];
  const season = getSeason(activeEntry.startMonth);
  const dayPhase = dayPhases[dayPhaseIndex];

  const scrollToEntry = useCallback((index: number) => {
    document.querySelector<HTMLElement>(`[data-career-entry="${index}"]`)?.scrollIntoView({ behavior: "smooth", block: "center" });
  }, []);

  const selectSeason = useCallback((nextSeason: Season) => {
    const index = careerEntries.findIndex((entry) => getSeason(entry.startMonth) === nextSeason);
    if (index >= 0) scrollToEntry(index);
  }, [scrollToEntry]);

  const togglePlayback = useCallback(() => {
    if (playing) {
      setPlaying(false);
      return;
    }
    setActiveIndex(0);
    setPlaying(true);
    document.querySelector<HTMLElement>('[data-career-entry="0"]')?.scrollIntoView({ behavior: "smooth", block: "center" });
  }, [playing]);

  useEffect(() => {
    const entries = [...document.querySelectorAll<HTMLElement>("[data-career-entry]")];
    if (!entries.length || !("IntersectionObserver" in window)) return;

    const observer = new IntersectionObserver((observations) => {
      const visible = observations
        .filter((observation) => observation.isIntersecting)
        .sort((left, right) => Math.abs(left.boundingClientRect.top) - Math.abs(right.boundingClientRect.top));
      const index = Number(visible[0]?.target.getAttribute("data-career-entry"));
      if (Number.isInteger(index) && index >= 0) setActiveIndex(index);
    }, { rootMargin: "-34% 0px -46% 0px", threshold: 0 });

    entries.forEach((entry) => observer.observe(entry));
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    let frame = 0;
    const updateProgress = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        const journey = document.getElementById("career");
        if (!journey) return;
        const journeyTop = journey.getBoundingClientRect().top + window.scrollY;
        const scrollableHeight = journey.offsetHeight - window.innerHeight;
        const nextProgress = scrollableHeight > 0 ? Math.max(0, Math.min(1, (window.scrollY - journeyTop) / scrollableHeight)) : 0;
        const quantizedProgress = Math.round(nextProgress * 80) / 80;
        setScrollProgress((current) => current === quantizedProgress ? current : quantizedProgress);
      });
    };

    window.addEventListener("scroll", updateProgress, { passive: true });
    window.addEventListener("resize", updateProgress);
    updateProgress();
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", updateProgress);
      window.removeEventListener("resize", updateProgress);
    };
  }, []);

  useEffect(() => {
    const timer = window.setInterval(() => setDayPhaseIndex((index) => (index + 1) % dayPhases.length), 9000);
    return () => window.clearInterval(timer);
  }, []);

  useEffect(() => {
    if (!playing) return;
    const timer = window.setTimeout(() => {
      const nextIndex = activeIndex + 1;
      if (nextIndex >= careerEntries.length) {
        setPlaying(false);
        return;
      }
      setActiveIndex(nextIndex);
      scrollToEntry(nextIndex);
    }, 3200);
    return () => window.clearTimeout(timer);
  }, [activeIndex, playing, scrollToEntry]);

  useEffect(() => {
    if (!playing) return;
    const stop = () => setPlaying(false);
    const stopOnKey = (event: KeyboardEvent) => {
      if (["ArrowDown", "ArrowUp", "PageDown", "PageUp", " "].includes(event.key)) stop();
    };
    window.addEventListener("wheel", stop, { passive: true });
    window.addEventListener("touchstart", stop, { passive: true });
    window.addEventListener("keydown", stopOnKey);
    return () => {
      window.removeEventListener("wheel", stop);
      window.removeEventListener("touchstart", stop);
      window.removeEventListener("keydown", stopOnKey);
    };
  }, [playing]);

  return (
    <main className={styles.page} data-season={season} data-time={dayPhase}>
      <PortfolioHeader current="history" />
      <HistoryTopHero season={season} onSeasonChange={selectSeason} />

      <section className={styles.journey} id="career" aria-label="경력 일대기">
        <aside className={styles.sceneColumn}>
          <div className={styles.sceneSticky}>
            <SeasonScene season={season} activeIndex={activeIndex} playing={playing} scrollProgress={scrollProgress} dayPhase={dayPhase} />
            <div className={styles.seasonLegend} aria-live="polite">
              <span>{activeEntry.period}</span>
              <strong>{activeEntry.company}</strong>
              <small>{activeEntry.role}</small>
            </div>
          </div>
        </aside>
        <div className={styles.chapters}>
          {careerEntries.map((entry, index) => {
            const entrySeason = getSeason(entry.startMonth);
            const current = activeIndex === index;
            return (
              <article className={`${styles.chapter}${current ? ` ${styles.chapterActive}` : ""}`} data-career-entry={index} key={entry.id} aria-current={current ? "step" : undefined}>
                <div className={styles.chapterRail} aria-hidden="true"><span>{String(index + 1).padStart(2, "0")}</span></div>
                <div className={styles.chapterCard} data-season={entrySeason}>
                  <div className={styles.chapterTop}>
                    <span>{entry.period}</span>
                    <span className={styles.chapterSeason}>{seasonLabels[entrySeason].name}</span>
                  </div>
                  <h2>{entry.company}</h2>
                  <p className={styles.role}>{entry.role}</p>
                  <h3>{entry.headline}</h3>
                  <p className={styles.description}>{entry.description}</p>
                  <ul>{entry.highlights.map((highlight) => <li key={highlight}>{highlight}</li>)}</ul>
                  {index < careerEntries.length - 1 ? <span className={styles.nextMarker}>다음 장면으로 <span aria-hidden="true">↓</span></span> : <span className={styles.nextMarker}>지금도 계속 걷는 중 <span aria-hidden="true">↗</span></span>}
                </div>
              </article>
            );
          })}
        </div>
      </section>

      <footer className={styles.footer}>
        <div className={styles.endingDog} aria-hidden="true"><span style={{ backgroundImage: `url(${process.env.NEXT_PUBLIC_BASE_PATH ?? ""}/career-seasons/dog-follow-walk8.png)` }} /></div>
        <p>처음에는 한 페이지의 UI를 만들었습니다.<br />지금은 서비스가 오래 잘 쓰이도록 화면과 개발 흐름을 함께 살핍니다.</p>
        <Link href="/">포트폴리오 홈으로 돌아가기 <span aria-hidden="true">↗</span></Link>
      </footer>
    </main>
  );
}
