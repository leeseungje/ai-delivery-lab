import { randomUUID } from "node:crypto";
import type { CreateRunInput, RunResponse } from "@/lib/contracts";
import { makeDemoRun } from "@/lib/demo-run";

type ModelPlan = {
  analysis: string;
  plan: string[];
  testPlan: string[];
  summary: string;
};

type ModelReview = {
  verdict: "ready" | "revise";
  findings: string[];
};

const stageTitles = ["요구사항 분석", "작업 계획", "독립 리뷰", "검증 계획", "결과 정리"] as const;

export function hasModelCredentials() {
  return Boolean(process.env.GROQ_API_KEY || process.env.LLM_API_KEY || process.env.OPENAI_API_KEY);
}

export class ModelRequestError extends Error {
  constructor(readonly status: number, readonly code?: string, readonly provider = "AI API") {
    super(`LLM 요청이 실패했습니다. (${status})`);
  }
}

export async function requestModel<T>(system: string, prompt: string, maxCompletionTokens?: number): Promise<T> {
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
      response_format: { type: "json_object" },
      ...(groqKey
        ? { reasoning_effort: "low", include_reasoning: false, max_completion_tokens: 1200 }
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

function asStringList(items: unknown, fallback: string[]): string[] {
  return Array.isArray(items)
    ? items.filter((item): item is string => typeof item === "string").slice(0, 5)
    : fallback;
}

export async function runHarness(input: CreateRunInput): Promise<RunResponse> {
  if (!hasModelCredentials()) return makeDemoRun(input);

  const rawPlan = await requestModel<Partial<ModelPlan>>(
      "당신은 요구사항 분석가입니다. 코드를 수정하거나 실행하지 말고 JSON으로 analysis(string), plan(string[]), testPlan(string[]), summary(string)를 반환하세요. 요청을 수용 조건과 위험 중심으로 정리하고 모호한 점을 표시하세요.",
      JSON.stringify({ project: input.project, request: input.request }),
  );
  const plan = {
    analysis: typeof rawPlan.analysis === "string" ? rawPlan.analysis : "요구사항 분석 결과를 받지 못했습니다.",
    plan: asStringList(rawPlan.plan, []),
    testPlan: asStringList(rawPlan.testPlan, []),
    summary: typeof rawPlan.summary === "string" ? rawPlan.summary : "작업 계획을 검토하세요.",
  };
  const rawReview = await requestModel<Partial<ModelReview>>(
      "당신은 구현 담당자와 분리된 독립 리뷰어입니다. 코드를 수정하지 말고 제공된 요청과 계획만 검토하세요. JSON으로 verdict(ready 또는 revise), findings(string[])를 반환하세요. 빠진 수용 조건, 예외 흐름, 검증 공백을 우선 찾으세요.",
      JSON.stringify({ request: input.request, plan }),
  );
  const review: ModelReview = {
    verdict: rawReview.verdict === "ready" ? "ready" : "revise",
    findings: asStringList(rawReview.findings, ["리뷰 결과를 사람이 확인해야 합니다."]),
  };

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
