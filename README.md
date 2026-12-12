# AI Delivery Lab

AI가 만든 결과를 그대로 반영하지 않고, 요구 분석·작업 계획·독립 리뷰·검증 계획을 거쳐 사람이 판단하는 개발 흐름을 보여주는 개인 포트폴리오 프로젝트입니다.

사내 코드, 내부 프롬프트, 조직명, 계정 정보, 업무 데이터는 사용하지 않습니다. 샘플 프로젝트와 입력은 모두 가상 데이터입니다.

**Live portfolio** · [Vercel](https://ai-delivery-lab.vercel.app) · [GitHub Pages](https://leeseungje.github.io/ai-delivery-lab/)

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

To enable model calls locally, set `LLM_API_KEY` or `OPENAI_API_KEY` in an untracked `.env.local` and restart `pnpm dev`. The provider defaults to OpenAI. Set `LLM_BASE_URL` and `LLM_MODEL` to select an OpenAI-compatible endpoint and model. With no key configured, the review workflow uses a deterministic sample and the portfolio customizer uses its browser rules.

## AI portfolio customization on Vercel

Import the repository as a Next.js project and use the normal `pnpm build` command. Add `OPENAI_API_KEY` or `LLM_API_KEY` as a server environment variable for the deployment and redeploy. Use the Preview environment to test the integration before sharing a production URL.

To use the Groq Free tier instead, set `GROQ_API_KEY` in the same server environment and redeploy. When this key is present, the server uses Groq's `openai/gpt-oss-20b` and does not fall back to OpenAI. The project follows the limits of the Groq account associated with the key.

`POST /api/customize` receives a prompt and the current appearance, asks the configured model for a partial set of display settings, and validates that result with Zod. The browser applies the result to the current page. The route shares the configured model provider with `POST /api/runs`. Keep provider keys out of the browser and Git.

배경, 글자색, 강조색은 각각 지정할 수 있습니다. 예를 들어 ‘배경은 라벤더, 글자색은 남색, 강조색은 민트로 하고 제목은 가운데로, 여백은 넓게 해줘’를 입력해 보세요. 브라우저 규칙은 이 조합을 모델 연결 없이도 적용합니다. ‘원래대로’로 전체 설정을 초기화합니다.

## AI 이미지 생성

`POST /api/character-image`는 자유 입력을 Cloudflare Workers AI의 FLUX.1 schnell에 보내고 JPEG를 반환합니다. 예를 들어 ‘노란 장화를 신은 닭’을 입력할 수 있습니다. 기존 브라우저 캐릭터 예시는 별도로 제공됩니다.

Cloudflare 계정의 **Workers Free** 플랜을 확인한 뒤 Workers AI 대시보드의 **Use REST API**에서 토큰과 계정 ID를 받습니다. 토큰에는 Workers AI Read 및 Edit 권한이 필요합니다. 로컬 `.env.local` 또는 Vercel의 서버 환경 변수에 아래 값을 설정하고 다시 빌드합니다.

| 환경 변수 | 값 |
| --- | --- |
| `CLOUDFLARE_ACCOUNT_ID` | Workers Free 계정 ID |
| `CLOUDFLARE_API_TOKEN` | 해당 계정의 Workers AI REST API 토큰 |
| `CLOUDFLARE_WORKERS_FREE` | Free 플랜 확인 후 `true` |

Free 플랜은 하루 10,000 뉴런까지 제공하며 초과 요청은 실패합니다. 이 환경 변수는 운영자의 Free 플랜 확인을 기록합니다. 계정 플랜이 바뀌면 활성화 값을 해제하세요. 별도 유료 제공업체나 AI Gateway는 사용하지 않습니다. [Cloudflare 요금](https://developers.cloudflare.com/workers-ai/platform/pricing/) · [REST 인증](https://developers.cloudflare.com/workers-ai/get-started/rest-api/)

## 대표 작업 실행 영상

대표 작업 오른쪽에 선택한 프로젝트의 실행 영상이 표시됩니다. 포인터를 올리면 재생하며, 키보드 포커스나 터치용 ‘영상 보기’ 버튼으로도 선택할 수 있습니다. 모션 감소 환경에서는 영상 컨트롤로 재생합니다. GitHub Pages에서도 동일한 영상을 제공합니다.

`public/previews/`의 무음 영상은 AI Delivery Lab의 로컬 데모 실행과 ERP Automation 및 Dokkaebi Poker의 공개 버전을 Playwright로 녹화한 자료입니다. [ERP 실행 화면](https://leeseungje.github.io/erp_system/) · [Dokkaebi Poker 실행 화면](https://leeseungje.github.io/dokkaebi-poker/)

## GitHub Pages

Build a static portfolio export with `pnpm build:pages`. The generated site is written to `out/` with the `/ai-delivery-lab` base path. Browser character examples, portfolio customization, and project videos work on the static site. Swagger displays the API contract. Run the project locally or on a Next.js server to use AI image generation and the review workflow.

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
