# AI Delivery Lab

AI가 만든 결과를 그대로 반영하지 않고, 요구 분석·작업 계획·독립 리뷰·검증 계획을 거쳐 사람이 판단하는 개발 흐름을 보여주는 개인 포트폴리오 프로젝트입니다.

사내 코드, 내부 프롬프트, 조직명, 계정 정보, 업무 데이터는 사용하지 않습니다. 샘플 프로젝트와 입력은 모두 가상 데이터입니다.

**Live portfolio:** <https://leeseungje.github.io/ai-delivery-lab/>

## What it demonstrates

- Next.js App Router로 UI와 서버 API를 한 프로젝트에서 운영
- Zod로 요청·응답 경계를 검증하고 OpenAPI 3.0 문서 제공
- 기본 가상 모델로 비용 없이 데모 실행
- 선택적으로 OpenAI 호환 API를 서버 환경 변수로 연결
- 리뷰 결과와 검증 계획을 화면에서 확인
- Playwright E2E로 사용자 흐름과 API 계약 확인

이 데모는 실제 저장소의 코드를 변경하거나 테스트·배포를 실행하지 않습니다. 모델이 연결되어도 결과는 계획·리뷰 초안이며, 코드 반영은 하지 않습니다.

## Architecture

```text
Browser
  ├─ Next.js portfolio UI
  ├─ POST /api/runs ─ Zod request validation
  │    ├─ Demo provider (default, no key)
  │    └─ OpenAI-compatible provider (optional, server only)
  └─ GET /api/openapi ─ Swagger UI at /api-docs
```

```text
Requirement
  → Analyze
  → Plan
  → Independent review
  → Verification plan
  → Human decision
```

## Run locally

Requirements: Node.js 20.9 or later and pnpm.

```bash
pnpm install
pnpm dev
```

Open `http://localhost:3000`. Swagger UI is at `http://localhost:3000/api-docs`; the OpenAPI document is at `/api/openapi`.

The default provider is deterministic and does not call an external model. For an optional OpenAI-compatible provider, copy `.env.example` to `.env.local` and set `LLM_API_KEY`, `LLM_BASE_URL`, and `LLM_MODEL`. In that mode, request text is sent to the configured provider to produce a plan and independent review. Keep the key server-side. Never add a real key to Git.

## GitHub Pages

Build a static portfolio export with `pnpm build:pages`. The generated site is written to `out/` with the `/ai-delivery-lab` base path. The public demo previews a small set of interactive characters and lets visitors customize the portfolio palette, headline, and profile motion. These previews run in the browser without a model call and do not publish changes. Swagger displays the API contract. Run the project locally or on a Next.js server to use the review workflow, `POST /api/runs`, and its optional LLM provider.

## Validate

```bash
pnpm lint
pnpm typecheck
pnpm exec playwright install chromium
pnpm test:e2e
pnpm build
```

The E2E suite covers the scroll-triggered roadmap, a complete demo run, API input validation, and the Swagger/OpenAPI contract.

## API

| Method | Path | Purpose |
| --- | --- | --- |
| `GET` | `/api/health` | Service health |
| `POST` | `/api/runs` | Analyze a sample request and return review/verification plans |
| `GET` | `/api/openapi` | OpenAPI 3.0 specification |

Example:

```bash
curl -X POST http://localhost:3000/api/runs \
  -H 'content-type: application/json' \
  -d '{"project":"worklife","request":"신청 내역 저장 후 목록으로 돌아오면 새 항목을 보여 주세요."}'
```

## Design decisions

- No code-writing or deployment permissions are granted to the demo pipeline.
- The implementation and review calls use separate system roles when a model is configured.
- Every request is validated at the API boundary; results are validated before returning.
- The demo is stateless and does not persist submitted requirements. Configured LLM mode sends the request to the provider you selected.
- An independent review can request a human follow-up; it does not silently mark every run as passed.

## Stack

Next.js · React · TypeScript · Zod · Swagger UI · OpenAPI · Playwright
