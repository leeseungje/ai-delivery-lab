import { randomUUID } from "node:crypto";
import { z } from "zod";
import type { CreateRunInput, RunResponse } from "@/lib/contracts";
import { makeDemoRun } from "@/lib/demo-run";

const modelPlanSchema = z.object({
  analysis: z.string(),
  plan: z.array(z.string()),
  testPlan: z.array(z.string()),
  summary: z.string(),
}).strict();

const modelReviewSchema = z.object({
  verdict: z.enum(["ready", "revise"]),
  findings: z.array(z.string()),
}).strict();

const stageTitles = ["요구사항 분석", "작업 계획", "독립 리뷰", "검증 계획", "결과 정리"] as const;

export function hasModelCredentials() {
  return Boolean(process.env.GROQ_API_KEY || process.env.LLM_API_KEY || process.env.OPENAI_API_KEY);
}

export class ModelRequestError extends Error {
  constructor(readonly status: number, readonly code?: string, readonly provider = "AI API") {
    super(`LLM 요청이 실패했습니다. (${status})`);
  }
}

export async function requestModel<T>(
  system: string,
  prompt: string,
  maxCompletionTokens?: number,
  schema?: { name: string; definition: z.ZodType },
): Promise<T> {
  const groqKey = process.env.GROQ_API_KEY;
  const apiKey = groqKey || process.env.LLM_API_KEY || process.env.OPENAI_API_KEY;
  if (!apiKey) throw new Error("AI 모델의 API 키가 설정되지 않았습니다.");

  const baseUrl = groqKey ? "https://api.groq.com/openai/v1"
    : (process.env.LLM_BASE_URL ?? "https://api.openai.com/v1").replace(/\/$/, "");
  const model = groqKey ? "openai/gpt-oss-20b" : process.env.LLM_MODEL ?? "gpt-4o-mini";
  const response = await fetch(`${baseUrl}/chat/completions`, {
    method: "POST",
    headers: {
      authorization: `Bearer ${apiKey}`,
      "content-type": "application/json",
    },
    body: JSON.stringify({
      model,
      temperature: 0.2,
      response_format: groqKey && schema
        ? { type: "json_schema", json_schema: { name: schema.name, schema: z.toJSONSchema(schema.definition, { target: "draft-7" }), strict: true } }
        : { type: "json_object" },
      ...(groqKey
        ? { reasoning_effort: "low", include_reasoning: false, max_completion_tokens: Math.max(1200, maxCompletionTokens ?? 0) }
        : maxCompletionTokens && { max_completion_tokens: maxCompletionTokens }),
      messages: [
        { role: "system", content: system },
        { role: "user", content: prompt },
      ],
    }),
    signal: AbortSignal.timeout(30_000),
    cache: "no-store",
  });

  if (!response.ok) {
    const failure = await response.json().catch(() => null) as { error?: { code?: unknown; type?: unknown } } | null;
    const code = [failure?.error?.code, failure?.error?.type].find((value) => typeof value === "string");
    throw new ModelRequestError(response.status, code, groqKey ? "Groq" : process.env.LLM_BASE_URL ? "AI API" : "OpenAI");
  }
  const payload = (await response.json()) as {
    choices?: Array<{ message?: { content?: string } }>;
  };
  const content = payload.choices?.[0]?.message?.content;
  if (!content) throw new Error("LLM 응답에 결과가 없습니다.");
  return JSON.parse(content) as T;
}

const includesKorean = (value: string) => /[가-힣]/.test(value);

export async function runHarness(input: CreateRunInput): Promise<RunResponse> {
  if (!hasModelCredentials()) return makeDemoRun(input);

  const plan = modelPlanSchema.parse(await requestModel(
    "당신은 한국어 UI 개발 요청을 검토하는 분석가입니다. JSON 키 analysis, plan, testPlan, summary를 모두 채우세요. 모든 문장은 자연스러운 한국어로 쓰세요. analysis는 요구사항과 수용 조건을 두 문장으로, plan은 구체적인 구현 단계 2~4개로, testPlan은 실행할 행동과 기대 결과가 있는 테스트 2~4개로, summary는 이번 요청의 핵심 검증 기준을 한 문장으로 작성하세요. 실패나 예외가 요청에 있으면 검증 항목에 포함하세요. 코드를 실행하거나 테스트를 실행했다고 주장하지 마세요.",
    JSON.stringify({ project: input.project, request: input.request }),
    2000,
    { name: "delivery_plan", definition: modelPlanSchema },
  ));
  if (plan.plan.length < 2 || plan.testPlan.length < 2 || ![plan.analysis, plan.summary, ...plan.plan, ...plan.testPlan].every(includesKorean)) {
    throw new Error("한국어 작업 계획과 검증 항목을 충분히 받지 못했습니다. 다시 실행해 주세요.");
  }

  const review = modelReviewSchema.parse(await requestModel(
    "당신은 작업 계획을 독립적으로 검토하는 리뷰어입니다. JSON으로 verdict(ready 또는 revise)와 findings(string[])를 반환하세요. 모든 검토 문장은 한국어로 쓰세요. 요청에서 빠진 수용 조건, 예외 흐름, 테스트 공백을 구체적으로 1~4개 적으세요. 수정할 점이 없다면 ready로 답하고 확인한 사항을 한 문장 적어 주세요. 테스트나 배포를 했다고 주장하지 마세요.",
    JSON.stringify({ request: input.request, plan }),
    1500,
    { name: "delivery_review", definition: modelReviewSchema },
  ));
  if (!review.findings.length || !review.findings.every(includesKorean)) {
    throw new Error("한국어 리뷰 항목을 받지 못했습니다. 다시 실행해 주세요.");
  }

  const reviewStatus = review.verdict === "ready" ? "complete" : "needs-attention";
  return {
    id: randomUUID(),
    provider: "openai-compatible",
    createdAt: new Date().toISOString(),
    status: review.verdict === "ready" ? "complete" : "needs-attention",
    stages: [
      {
        id: "understand",
        title: stageTitles[0],
        status: "complete",
        detail: plan.analysis,
        items: ["요구사항을 코드 변경 전에 구조화"],
      },
      {
        id: "plan",
        title: stageTitles[1],
        status: "complete",
        detail: "작업 범위와 확인할 조건을 구현 전에 분리했습니다.",
        items: plan.plan,
      },
      {
        id: "review",
        title: stageTitles[2],
        status: reviewStatus,
        detail: review.verdict === "ready" ? "계획에 큰 누락이 없습니다." : "진행 전에 확인할 항목이 남았습니다.",
        items: review.findings,
      },
      {
        id: "verify",
        title: stageTitles[3],
        status: "not-run",
        detail: "테스트 실행이 아니라 검증 계획만 생성했습니다.",
        items: plan.testPlan,
      },
      {
        id: "report",
        title: stageTitles[4],
        status: "complete",
        detail: plan.summary,
        items: ["코드 변경 없음", "배포·외부 시스템 연동 없음"],
      },
    ],
    summary: plan.summary,
    executionNote: "연결된 LLM이 계획과 리뷰 초안을 만들었습니다. 실제 저장소의 코드 수정·테스트 실행·배포는 하지 않았습니다.",
  };
}
