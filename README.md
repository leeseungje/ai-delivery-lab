# AI Delivery Lab

AI가 만든 결과를 그대로 반영하지 않고, 요구 분석·작업 계획·독립 리뷰·검증 계획을 거쳐 사람이 판단하는 개발 흐름을 보여주는 개인 포트폴리오 프로젝트입니다.

사내 코드, 내부 프롬프트, 조직명, 계정 정보, 업무 데이터는 사용하지 않습니다. 샘플 프로젝트와 입력은 모두 가상 데이터입니다.

**Live portfolio** · [Vercel](https://ai-delivery-lab.vercel.app) · [GitHub Pages](https://leeseungje.github.io/ai-delivery-lab/)

## 공개 데모에서 해볼 일

| 기능 | 입력 또는 조작 | 확인할 결과 |
| --- | --- | --- |
| [포트폴리오 꾸미기](https://ai-delivery-lab.vercel.app/#lab) | “배경은 라벤더, 글자색은 남색, 강조색은 민트로 하고 제목은 가운데로” | 색상과 배치가 적용됩니다. 이어서 글자색만 요청하면 기존 배경과 배치는 유지됩니다. |
| [AI 캐릭터 만들기](https://ai-delivery-lab.vercel.app/#lab) | “노란 장화를 신은 닭을 만들어줘”를 입력하고 **AI 이미지 생성** 선택 | 생성된 정지 일러스트가 미리보기에 표시됩니다. |
| [AI Delivery Lab](https://ai-delivery-lab.vercel.app/#delivery-review) | **Search**를 선택하면 검색 결과가 비었을 때의 예시 요청이 채워집니다. 편집 후 **파이프라인 실행**을 누릅니다. | 연결된 모델이 한국어로 작업 계획과 독립 리뷰를 반환합니다. 검증 항목은 실행할 테스트의 계획입니다. |
| [대표 작업](https://ai-delivery-lab.vercel.app/#projects) | 카드에 포인터를 올리거나 **영상 보기**를 선택 | 선택한 프로젝트의 실제 사용 화면을 영상으로 확인할 수 있습니다. |
| [취미](https://ai-delivery-lab.vercel.app/hobbies) | 운동·영화·음악 감상·드라이브·여행·게임 | 선택한 취미에 따라 고릴라의 모습과 한마디가 바뀌고, 상세 카드를 펼쳐 볼 수 있습니다. |

프로필 캐릭터를 누르고 보고 싶은 작업을 고르면 그 영상부터 둘러볼 수 있습니다. 각 영상 아래에서 제가 한 일을 확인하고 **다음 작업 보기**로 이어갈 수 있습니다. 캐릭터 만들기와 포트폴리오 꾸미기도 같은 안내에서 열 수 있습니다.

AI로 그림을 만든 뒤 **이 캐릭터를 가이드로 쓰기**를 누르면, 현재 페이지에서 그 캐릭터가 스크롤을 따라다닙니다. 섹션마다 다른 한마디를 보여주고, 한 섹션에 12초 이상 머물면 졸다가 눌렀을 때 깨어납니다. 마지막 섹션에서는 축하 인사가 나옵니다. **기본 가이드로 돌아가기**로 복구할 수 있습니다.

포트폴리오 꾸미기는 현재 화면의 미리보기에만 적용됩니다. **원래대로**를 누르면 기본 설정을 복원합니다.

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
Next.js portfolio
  ├─ Appearance preview → browser interpreter → validated appearance patch
  │                       └─ POST /api/customize → optional text model
  ├─ Character preview  → built-in illustrations or POST /api/character-image
  │                                                └─ Cloudflare Workers AI
  ├─ Delivery Lab       → POST /api/runs → sample or two text-model calls
  └─ Selected Work      → local video assets in public/previews/
```

### 코드에서 찾아볼 곳

| 경로 | 역할 |
| --- | --- |
| [lab-dashboard.tsx](src/components/lab-dashboard.tsx) | 포트폴리오 화면, 꾸미기 상태, 스크롤 프로필, 샘플 프로젝트와 리뷰 결과 |
| [portfolio-appearance.ts](src/lib/portfolio-appearance.ts) | 꾸미기 입력·응답 스키마, 기본 설정, 한국어 브라우저 해석 |
| [character-preview-lab.tsx](src/components/character-preview-lab.tsx) | 꾸미기 요청 제출, 캐릭터 예시와 생성 이미지 미리보기 |
| [harness.ts](src/lib/harness.ts) | 텍스트 모델 선택, 작업 계획과 독립 리뷰, 한국어 응답 검증 |
| [selected-work.tsx](src/components/selected-work.tsx) | 대표 작업 링크와 영상 선택, 입력 방식별 재생 |
| [build-github-pages.mjs](scripts/build-github-pages.mjs) | 서버 전용 경로를 제외하는 정적 빌드 |

프롬프트로 명시한 값 중 브라우저가 해석할 수 있는 필드는 모델 결과보다 우선합니다. 모델 연결이 실패해도 이미 해석한 필드는 적용되며, 화면에 적용 경로를 표시합니다. 응답의 변경 필드만 기존 상태에 합쳐서 후속 요청이 이전 설정을 초기화하지 않게 했습니다.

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

`POST /api/character-image`는 한국어 요청을 영어 이미지 설명으로 바꾼 후 Cloudflare Workers AI의 FLUX.1 schnell에 보내고 JPEG를 반환합니다. 단순한 병아리 요청은 동물의 특징을 직접 설명하고, 자세한 요청은 연결된 텍스트 모델로 해석합니다. 예를 들어 ‘노란 장화를 신은 닭’을 입력할 수 있습니다. 기존 브라우저 캐릭터 예시는 별도로 제공됩니다.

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

Playwright는 기본 리뷰 실행, 짧은 입력 거절, 스크롤 로드맵, Swagger 계약, 한국어 꾸미기와 복원, 영상의 포인터·키보드·터치 동작, 이미지 API의 입력 검증과 키 미설정 동작을 확인합니다. 캐릭터 안내의 키보드 탐색도 포함합니다. 실제 외부 모델 연결은 배포 환경에서 따로 검증합니다.

### 배포 후 확인

| 배포 | 확인 순서 |
| --- | --- |
| Vercel | 꾸미기와 초기화 → Search 예시로 한국어 리뷰와 테스트 계획 확인 → 이미지 사용이 설정된 경우 캐릭터 생성 |
| GitHub Pages | `pnpm build:pages` 실행 후 `out/` 산출물 확인 → 브라우저 꾸미기와 캐릭터 예시 확인 → 프로젝트 영상 정상 로딩 확인 |

Vercel에 등록한 환경 변수는 새 배포부터 적용됩니다. GitHub Pages는 저장소 경로 아래에 배포되므로 영상이나 프로필 이미지 경로를 추가할 때 `/ai-delivery-lab` 하위에서도 열리는지 확인합니다.

### 자주 확인하는 오류

| 증상 | 확인할 곳 |
| --- | --- |
| AI 이미지 생성 버튼이 비활성화됨 | Vercel 공개 주소인지 확인한 뒤 Cloudflare 환경 변수 세 개와 해당 변수가 적용된 배포를 확인합니다. |
| 생성 API가 `429`를 반환함 | 응답 메시지를 확인하고 Groq 또는 Cloudflare 계정의 사용량을 확인합니다. |
| 꾸미기의 일부만 적용됨 | 지원하는 설정인지 확인합니다. 브라우저 해석만 적용했다는 안내가 있으면 배포 환경의 텍스트 모델 연결도 확인합니다. |
| 홈에서는 보이던 영상이 GitHub Pages에서 열리지 않음 | `public/previews/`에 파일이 포함됐는지와 브라우저 요청 URL의 기본 경로를 확인합니다. |

## API

| Method | Path | Purpose |
| --- | --- | --- |
| `GET` | `/api/health` | Service health |
| `POST` | `/api/runs` | Analyze a sample request and return review/verification plans |
| `POST` | `/api/customize` | Return validated appearance changes for a prompt and the current settings |
| `POST` | `/api/character-image` | Return a JPEG for a character prompt when Workers AI is configured |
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
