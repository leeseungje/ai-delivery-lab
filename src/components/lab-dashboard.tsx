"use client";

import Link from "next/link";
import { useState } from "react";
import type { CreateRunInput, RunResponse } from "@/lib/contracts";

const stageOrder = [
  { id: "understand", icon: "01", title: "요구 분석", caption: "모호한 요청을 조건으로" },
  { id: "plan", icon: "02", title: "작업 설계", caption: "범위와 수용 기준" },
  { id: "review", icon: "03", title: "독립 리뷰", caption: "누락과 위험 다시 확인" },
  { id: "verify", icon: "04", title: "검증 계획", caption: "변경에 맞는 체크" },
  { id: "report", icon: "05", title: "결과 기록", caption: "판단 근거를 남김" },
] as const;

const sampleRequest = "복지 신청을 수정한 뒤 목록으로 돌아오면, 방금 저장한 신청 내역이 보이도록 흐름을 개선해 주세요.";

export function LabDashboard() {
  const [project, setProject] = useState<CreateRunInput["project"]>("worklife");
  const [request, setRequest] = useState(sampleRequest);
  const [result, setResult] = useState<RunResponse | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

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

  const resultById = new Map(result?.stages.map((stage) => [stage.id, stage]));

  return (
    <main>
      <header className="topbar">
        <Link className="brand" href="/" aria-label="AI Delivery Lab 홈">
          <span className="brand-mark">A<span>·</span>D</span>
          <span className="brand-name">AI DELIVERY LAB</span>
        </Link>
        <nav className="topnav" aria-label="주요 메뉴">
          <a href="#approach">Approach</a>
          <a href="#projects">Selected work</a>
          <Link href="/api-docs">API docs <span aria-hidden="true">↗</span></Link>
        </nav>
        <span className="top-status"><i /> PERSONAL SANDBOX</span>
      </header>

      <section className="hero wrap">
        <div className="hero-copy">
          <p className="eyebrow"><span>01</span> ENGINEERING NOTES / 2026</p>
          <h1>빠르게 맡기고,<br /><em>다시 확인합니다.</em></h1>
          <p className="hero-lead">AI가 만든 결과를 그대로 믿지 않습니다. 요구를 정리하고, 구현 계획을 나누고, 독립 리뷰와 검증 기준을 통과시키는 개발 흐름을 설계합니다.</p>
          <div className="hero-actions">
            <a className="button button-primary" href="#lab">데모 실행 <span aria-hidden="true">↓</span></a>
            <Link className="button button-quiet" href="/api-docs">Swagger API 보기 <span aria-hidden="true">↗</span></Link>
          </div>
          <div className="hero-footnote"><span className="pulse" /> SANDBOX MODE <span className="divider" /> 코드 수정·배포 없이 흐름만 시연합니다</div>
        </div>
        <div className="hero-art" aria-label="5단계 검증 파이프라인 시각화">
          <div className="orbit orbit-one" /><div className="orbit orbit-two" />
          <div className="core-card"><span className="core-kicker">DELIVERY LOOP</span><span className="core-title">AI <b>×</b> HUMAN</span><span className="core-sub">작업 위임 + 결과 검증</span></div>
          <span className="orbit-node node-a">SPEC</span><span className="orbit-node node-b">BUILD</span><span className="orbit-node node-c">REVIEW</span><span className="orbit-node node-d">VERIFY</span>
          <span className="art-coordinate">37° 29′ 57″ N<br />126° 53′ 21″ E</span>
        </div>
        <div className="hero-index">01 <span>/ 04</span></div>
      </section>

      <section className="proof-strip wrap" aria-label="프로젝트 요약">
        <div><span className="proof-label">EXPERIENCE</span><strong>17<span>+</span> years</strong><small>Frontend engineering</small></div>
        <div><span className="proof-label">FOCUS</span><strong>Delivery systems</strong><small>Legacy · API · Quality</small></div>
        <div><span className="proof-label">METHOD</span><strong>Human in the loop</strong><small>AI execution, human decisions</small></div>
        <div className="proof-note">현업에서 얻은 원칙을<br />가상의 데이터로 재구성한 개인 실험실</div>
      </section>

      <section className="lab-section wrap" id="lab">
        <div className="section-heading">
          <div><p className="eyebrow"><span>02</span> INTERACTIVE DEMO</p><h2>Delivery control room</h2></div>
          <p>가상의 요청을 넣고 단계별 분석·리뷰 결과를 확인해 보세요.<br />기본 모드는 API 키 없이 실행되는 데모입니다.</p>
        </div>

        <div className="console-grid">
          <section className="console-card request-card" aria-labelledby="request-title">
            <div className="card-topline"><span className="mono-label">01 / REQUEST</span><span className="small-chip">INPUT</span></div>
            <h3 id="request-title">작업 요청</h3>
            <label className="field-label" htmlFor="project-select">샘플 프로젝트</label>
            <select id="project-select" value={project} onChange={(event) => setProject(event.target.value as CreateRunInput["project"])}>
              <option value="portal">Portal · 권한 설정 화면</option>
              <option value="worklife">WorkLife · 복지 신청 흐름</option>
              <option value="search">Search · 검색 결과 위젯</option>
            </select>
            <label className="field-label" htmlFor="request-input">요구사항</label>
            <textarea id="request-input" value={request} onChange={(event) => setRequest(event.target.value)} maxLength={1200} />
            <div className="input-meta"><span>데모 입력은 저장되지 않습니다</span><span>{request.length}/1200</span></div>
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

          <section className="console-card output-card" aria-labelledby="output-title" aria-live="polite">
            <div className="card-topline"><span className="mono-label">03 / REVIEW OUTPUT</span><span className="small-chip">{result?.provider === "openai-compatible" ? "LLM" : "MOCK"}</span></div>
            <h3 id="output-title">독립 리뷰</h3>
            {result ? <>
              <div className={`review-banner ${result.status}`}><span className="review-symbol">{result.status === "complete" ? "✓" : "!"}</span><div><strong>{result.status === "complete" ? "진행 준비" : "확인 후 진행"}</strong><small>{result.provider === "demo" ? "가상 모델 결과" : "연결된 모델 결과"}</small></div></div>
              <ul className="finding-list">{result.stages.find((stage) => stage.id === "review")?.items.map((item) => <li key={item}>{item}</li>)}</ul>
              <p className="execution-note">{result.executionNote}</p>
            </> : <div className="empty-review"><span className="empty-orbit">◎</span><strong>아직 실행 결과가 없습니다</strong><p>왼쪽에 요청을 입력하고<br />파이프라인을 실행하세요.</p></div>}
          </section>
        </div>

        {result && <section className="run-report" aria-label="파이프라인 실행 결과">
          <div className="report-heading"><div><p className="eyebrow"><span>RUN {result.id.slice(0, 8).toUpperCase()}</span></p><h3>검토 기록</h3></div><time>{new Date(result.createdAt).toLocaleString("ko-KR", { dateStyle: "medium", timeStyle: "short" })}</time></div>
          <div className="report-stages">{result.stages.map((stage) => <article className="report-stage" key={stage.id}><div className="report-stage-head"><span>{stage.title}</span><b className={`tag-${stage.status}`}>{stage.status === "not-run" ? "미실행" : stage.status === "needs-attention" ? "확인 필요" : "완료"}</b></div><p>{stage.detail}</p>{stage.items.length > 0 && <ul>{stage.items.map((item) => <li key={item}>{item}</li>)}</ul>}</article>)}</div>
        </section>}
      </section>

      <section className="approach-section wrap" id="approach">
        <div className="section-heading">
          <div><p className="eyebrow"><span>03</span> ENGINEERING APPROACH</p><h2>AI를 붙이는 곳보다,<br />경계를 설계합니다.</h2></div>
          <p>요구 분석과 반복 작업은 위임할 수 있어도, 범위와 완료 기준은 사람이 정합니다. 리뷰와 검증은 구현 세션과 분리해 편향을 줄입니다.</p>
        </div>
        <div className="principles-grid">
          <article><span className="principle-index">A / 01</span><h3>작업을 작게 나눕니다</h3><p>요구사항을 구현·리뷰·검증 단위로 나눠 각 단계가 확인할 결과를 분명히 합니다.</p><span className="principle-mark">↗</span></article>
          <article><span className="principle-index">A / 02</span><h3>검증 기준을 먼저 둡니다</h3><p>기획 조건, API 계약, 변경 파일과 회귀 범위를 기준으로 결과를 점검합니다.</p><span className="principle-mark">⌁</span></article>
          <article><span className="principle-index">A / 03</span><h3>실행 권한은 분리합니다</h3><p>데모는 결과를 제안하고 기록합니다. 코드 수정과 배포는 사람의 승인 영역으로 둡니다.</p><span className="principle-mark">⊙</span></article>
        </div>
      </section>

      <section className="work-section wrap" id="projects">
        <div className="section-heading"><div><p className="eyebrow"><span>04</span> SELECTED WORK</p><h2>공개 가능한 프로젝트</h2></div><p>각 저장소의 목표와 판단 과정을 README에서 바로 확인할 수 있도록 정리합니다.</p></div>
        <div className="work-grid">
          <a className="work-card" href="https://github.com/leeseungje/erp_system" target="_blank" rel="noreferrer"><span className="work-meta">01 / WORKFLOW AUTOMATION</span><h3>ERP Automation System</h3><p>결재 입력·누락 확인·결재자 지정 흐름을 가상 데이터로 구성한 자동화 데모.</p><div className="work-tags"><span>Next.js</span><span>Mock API</span><span>Playwright</span></div><span className="work-arrow">↗</span></a>
          <a className="work-card" href="https://github.com/leeseungje/dokkaebi-poker" target="_blank" rel="noreferrer"><span className="work-meta">02 / GAME SYSTEMS</span><h3>Dokkaebi Poker</h3><p>게임 규칙과 화면을 분리하고, 점수 계산·효과 조합을 테스트 가능한 구조로 만든 덱빌딩 게임.</p><div className="work-tags"><span>TypeScript</span><span>Vite</span><span>Vitest</span></div><span className="work-arrow">↗</span></a>
          <Link className="work-card work-card-outline" href="/api-docs"><span className="work-meta">03 / API CONTRACT</span><h3>Swagger API</h3><p>요청 검증부터 결과 반환까지 직접 호출해 보는 OpenAPI 계약.</p><div className="work-tags"><span>OpenAPI 3</span><span>Zod</span><span>Next Route Handler</span></div><span className="work-arrow">↗</span></Link>
        </div>
        <p className="privacy-note"><span>PRIVATE BY DESIGN</span> 사내 코드·프롬프트·계정 정보·업무 데이터는 이 데모에 포함하지 않습니다.</p>
      </section>

      <footer className="footer wrap"><Link className="brand" href="/"><span className="brand-mark">A<span>·</span>D</span><span className="brand-name">AI DELIVERY LAB</span></Link><span>Built as an independent engineering demo · 2026</span><Link href="/api-docs">Open API reference ↗</Link></footer>
    </main>
  );
}
