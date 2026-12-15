"use client";

import Link from "next/link";
import { useRef, useState } from "react";

const projects = [
  {
    id: "delivery", type: "AI DELIVERY SYSTEM", title: "AI Delivery Lab", repo: "ai-delivery-lab",
    description: "개발 요청을 넣으면 해야 할 일과 빠뜨린 조건을 AI가 정리해 줍니다.",
    tourLabel: "개발할 때 실수를 줄이는 법",
    contribution: "요청을 이해하는 단계와 빠진 조건을 다시 살피는 단계를 따로 만들었어요.",
    tags: ["Next.js", "OpenAPI", "Playwright"],
  },
  {
    id: "erp", type: "WORKFLOW AUTOMATION", title: "ERP Automation", repo: "erp_system",
    description: "결재서를 쓰고, 빠진 항목이 있는지 제출 전에 확인할 수 있습니다.",
    tourLabel: "반복되는 결재 업무 줄이기",
    contribution: "결재서를 작성하면서 꼭 필요한 항목이 빠졌는지 확인하는 화면을 만들었어요.",
    tags: ["Next.js", "Mock API", "Playwright"],
  },
  {
    id: "poker", type: "GAME SYSTEMS", title: "Dokkaebi Poker", repo: "dokkaebi-poker",
    description: "카드를 고르고 점수를 모으는 1인용 카드 게임입니다.",
    tourLabel: "혼자 만든 카드 게임 보기",
    contribution: "카드 점수를 계산하는 코드와 화면을 나눠서, 규칙을 바꿀 때 점수를 따로 확인할 수 있게 했어요.",
    tags: ["TypeScript", "Vite", "Vitest"],
  },
] as const;

const basePath = process.env.NEXT_PUBLIC_BASE_PATH ?? "";
export const workTourOptions = [projects[1], projects[0], projects[2]];
export type WorkTour = { start: typeof projects[number]["id"]; step: number; autoplay: boolean };

export function SelectedWork({ tour, onTourChange }: { tour: WorkTour | null; onTourChange: (tour: WorkTour | null) => void }) {
  const [selection, setSelection] = useState({ index: 0, autoplay: false });
  const [failed, setFailed] = useState("");
  const preview = useRef<HTMLElement>(null);
  const startIndex = tour ? projects.findIndex(({ id }) => id === tour.start) : 0;
  const activeIndex = tour ? (startIndex + tour.step) % projects.length : selection.index;
  const active = projects[activeIndex];
  const autoplay = tour?.autoplay ?? selection.autoplay;

  function select(index: number, autoplay = false) {
    setFailed("");
    setSelection({ index, autoplay: autoplay && !window.matchMedia("(prefers-reduced-motion: reduce)").matches });
  }

  function endTour() {
    select(activeIndex);
    onTourChange(null);
    preview.current?.focus({ preventScroll: true });
  }

  return (
    <section className="work-section wrap" id="projects">
      <div className="section-heading">
        <div><p className="eyebrow"><span>04</span> PERSONAL PROJECTS</p><h2>직접 만든 데모</h2></div>
        <p>아래는 개인 프로젝트입니다. 실무에서 맡은 범위와 결과는 <Link href="/history">경력 페이지</Link>에 정리했습니다.</p>
      </div>
      <div className="work-showcase">
        <div className="work-grid">
          {projects.map((project, index) => (
            <article key={project.id} className={`work-card${index === 0 ? " work-card-featured" : ""}`}
              onPointerEnter={(event) => { if (!tour && event.pointerType === "mouse") select(index, true); }}>
              <a href={`https://github.com/leeseungje/${project.repo}`} target="_blank" rel="noreferrer" onFocus={() => { if (!tour) select(index); }}>
                <span className="work-meta">{String(index + 1).padStart(2, "0")} / {project.type}</span>
                <h3>{project.title}</h3>
                <span className="work-arrow" aria-hidden="true">↗</span>
              </a>
              <p>{project.description}</p>
              <div className="work-tags">{project.tags.map((tag) => <span key={tag}>{tag}</span>)}</div>
              <button type="button" className="button button-quiet work-preview-button" aria-controls="work-preview"
                aria-label={`${project.title} 영상 보기`} aria-pressed={activeIndex === index}
                onFocus={() => { if (!tour) select(index); }} onClick={() => {
                  onTourChange(null);
                  select(index, true);
                  if (window.matchMedia("(max-width: 760px)").matches) preview.current?.scrollIntoView({ block: "nearest" });
                }}>영상 보기</button>
            </article>
          ))}
        </div>
        <figure className="work-preview" id="work-preview" ref={preview} aria-label="프로젝트 영상 미리보기" tabIndex={-1}>
          <figcaption aria-live="polite">{active.title} · 실제 실행 화면</figcaption>
          <video key={`${active.id}-${autoplay}`} src={`${basePath}/previews/${active.id}.webm`}
            aria-label={`${active.title} 실행 영상`} controls muted playsInline preload="metadata"
            autoPlay={autoplay} onError={() => setFailed(active.id)} />
          {failed === active.id && <p role="status">영상을 불러오지 못했습니다.</p>}
          {tour && <div className="work-tour">
            <p aria-live="polite"><strong>제가 한 일</strong> {active.contribution}</p>
            <div className="work-tour-actions">
              <span>{tour.step + 1} / {projects.length}</span>
              {tour.step + 1 < projects.length ? <>
                <button className="button button-quiet" type="button" onClick={endTour}>그만 보기</button>
                <button className="button button-primary" type="button" onClick={() => {
                  setFailed("");
                  onTourChange({ ...tour, step: tour.step + 1 });
                }}>다음 작업 보기 <span aria-hidden="true">→</span></button>
              </> : <button className="button button-primary" type="button" onClick={endTour}>둘러보기 마치기</button>}
            </div>
          </div>}
        </figure>
      </div>
      <p className="privacy-note"><span>PUBLIC BY DESIGN</span> 회사 내부 코드·프롬프트·계정 정보·업무 데이터는 공개하지 않습니다.</p>
    </section>
  );
}
