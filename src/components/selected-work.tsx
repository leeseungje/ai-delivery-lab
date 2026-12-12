"use client";

import { useRef, useState } from "react";

const projects = [
  {
    id: "delivery", type: "AI DELIVERY SYSTEM", title: "AI Delivery Lab", repo: "ai-delivery-lab",
    description: "개발 요청을 분석하고, 작업 계획을 리뷰한 뒤 검증 항목을 정하는 흐름을 보여주는 데모입니다.",
    tags: ["Next.js", "OpenAPI", "Playwright"],
  },
  {
    id: "erp", type: "WORKFLOW AUTOMATION", title: "ERP Automation", repo: "erp_system",
    description: "결재서 작성과 필수 항목 확인 흐름을 가상 데이터로 경험하는 업무 자동화 데모.",
    tags: ["Next.js", "Mock API", "Playwright"],
  },
  {
    id: "poker", type: "GAME SYSTEMS", title: "Dokkaebi Poker", repo: "dokkaebi-poker",
    description: "게임 규칙과 화면을 분리하고, 점수 계산과 효과 조합을 테스트 가능한 구조로 구현.",
    tags: ["TypeScript", "Vite", "Vitest"],
  },
] as const;

const basePath = process.env.NEXT_PUBLIC_BASE_PATH ?? "";

export function SelectedWork() {
  const [selection, setSelection] = useState({ index: 0, autoplay: false });
  const [failed, setFailed] = useState("");
  const preview = useRef<HTMLElement>(null);
  const active = projects[selection.index];

  function select(index: number, autoplay = false) {
    setFailed("");
    setSelection({ index, autoplay: autoplay && !window.matchMedia("(prefers-reduced-motion: reduce)").matches });
  }

  return (
    <section className="work-section wrap" id="projects">
      <div className="section-heading">
        <div><p className="eyebrow"><span>04</span> SELECTED WORK</p><h2>직접 만든 것과,<br />직접 설계한 흐름</h2></div>
        <p>개인 프로젝트와 안전한 샌드박스 데모입니다.<br />실행 화면을 미리 보고 저장소에서 자세히 확인할 수 있습니다.</p>
      </div>
      <div className="work-showcase">
        <div className="work-grid">
          {projects.map((project, index) => (
            <article key={project.id} className={`work-card${index === 0 ? " work-card-featured" : ""}`}
              onPointerEnter={(event) => { if (event.pointerType === "mouse") select(index, true); }}>
              <a href={`https://github.com/leeseungje/${project.repo}`} target="_blank" rel="noreferrer" onFocus={() => select(index)}>
                <span className="work-meta">{String(index + 1).padStart(2, "0")} / {project.type}</span>
                <h3>{project.title}</h3>
                <span className="work-arrow" aria-hidden="true">↗</span>
              </a>
              <p>{project.description}</p>
              <div className="work-tags">{project.tags.map((tag) => <span key={tag}>{tag}</span>)}</div>
              <button type="button" className="button button-quiet work-preview-button" aria-controls="work-preview"
                aria-label={`${project.title} 영상 보기`} aria-pressed={selection.index === index}
                onFocus={() => select(index)} onClick={() => {
                  select(index, true);
                  if (window.matchMedia("(max-width: 760px)").matches) preview.current?.scrollIntoView({ block: "nearest" });
                }}>영상 보기</button>
            </article>
          ))}
        </div>
        <figure className="work-preview" id="work-preview" ref={preview} aria-label="프로젝트 영상 미리보기">
          <figcaption aria-live="polite">{active.title} · 실제 실행 화면</figcaption>
          <video key={`${active.id}-${selection.autoplay}`} src={`${basePath}/previews/${active.id}.webm`}
            aria-label={`${active.title} 실행 영상`} controls muted playsInline preload="metadata"
            autoPlay={selection.autoplay} onError={() => setFailed(active.id)} />
          {failed === active.id && <p role="status">영상을 불러오지 못했습니다.</p>}
        </figure>
      </div>
      <p className="privacy-note"><span>PUBLIC BY DESIGN</span> 회사 내부 코드·프롬프트·계정 정보·업무 데이터는 공개하지 않습니다.</p>
    </section>
  );
}
