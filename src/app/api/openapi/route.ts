import { NextResponse } from "next/server";

const spec = {
  openapi: "3.0.3",
  info: {
    title: "AI Delivery Lab API",
    version: "1.0.0",
    description: "요구사항 분석과 독립 리뷰 계획을 보여주는 안전한 포트폴리오 데모 API입니다.",
  },
  servers: [{ url: "/", description: "현재 실행 환경" }],
  paths: {
    "/api/health": {
      get: {
        summary: "서비스 상태 확인",
        responses: { "200": { description: "서비스가 동작 중입니다." } },
      },
    },
    "/api/runs": {
      post: {
        summary: "가상 개발 파이프라인 실행",
        description: "요구사항, 작업 계획, 독립 리뷰와 검증 계획을 반환합니다. 소스 코드를 수정하거나 테스트·배포를 실행하지 않습니다.",
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: {
                type: "object",
                required: ["project", "request"],
                properties: {
                  project: { type: "string", enum: ["portal", "worklife", "search"] },
                  request: { type: "string", minLength: 12, maxLength: 1200 },
                },
              },
              example: {
                project: "worklife",
                request: "신청 완료 후 목록으로 돌아왔을 때 방금 제출한 항목이 보이도록 흐름을 개선해 주세요.",
              },
            },
          },
        },
        responses: {
          "201": {
            description: "파이프라인 계획과 리뷰 결과를 반환했습니다.",
            content: {
              "application/json": {
                schema: {
                  type: "object",
                  required: ["id", "provider", "createdAt", "status", "stages", "summary", "executionNote"],
                  properties: {
                    id: { type: "string", format: "uuid" },
                    provider: { type: "string", enum: ["demo", "openai-compatible"] },
                    createdAt: { type: "string", format: "date-time" },
                    status: { type: "string", enum: ["complete", "needs-attention"] },
                    stages: {
                      type: "array",
                      items: {
                        type: "object",
                        required: ["id", "title", "status", "detail", "items"],
                        properties: {
                          id: { type: "string", enum: ["understand", "plan", "review", "verify", "report"] },
                          title: { type: "string" },
                          status: { type: "string", enum: ["complete", "needs-attention", "not-run"] },
                          detail: { type: "string" },
                          items: { type: "array", items: { type: "string" } },
                        },
                      },
                    },
                    summary: { type: "string" },
                    executionNote: { type: "string" },
                  },
                },
              },
            },
          },
          "400": {
            description: "입력 형식이 올바르지 않습니다.",
            content: {
              "application/json": {
                schema: {
                  type: "object",
                  properties: {
                    error: { type: "string" },
                    details: { type: "object" },
                  },
                },
              },
            },
          },
          "502": {
            description: "모델 요청 또는 실행에 실패했습니다.",
            content: {
              "application/json": {
                schema: {
                  type: "object",
                  properties: { error: { type: "string" } },
                },
              },
            },
          },
        },
      },
    },
  },
} as const;

export function GET() {
  return NextResponse.json(spec, {
    headers: { "Cache-Control": "public, max-age=300, stale-while-revalidate=600" },
  });
}
