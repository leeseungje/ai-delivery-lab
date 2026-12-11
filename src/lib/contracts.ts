import { z } from "zod";

export const createRunSchema = z.object({
  request: z.string().trim().min(12, "요청을 12자 이상 입력해 주세요.").max(1200),
  project: z.enum(["portal", "worklife", "search"]),
});

export const runStageSchema = z.object({
  id: z.enum(["understand", "plan", "review", "verify", "report"]),
  title: z.string(),
  status: z.enum(["complete", "needs-attention", "not-run"]),
  detail: z.string(),
  items: z.array(z.string()).default([]),
});

export const runResponseSchema = z.object({
  id: z.string(),
  provider: z.enum(["demo", "openai-compatible"]),
  createdAt: z.string(),
  status: z.enum(["complete", "needs-attention"]),
  stages: z.array(runStageSchema),
  summary: z.string(),
  executionNote: z.string(),
});

export type CreateRunInput = z.infer<typeof createRunSchema>;
export type RunResponse = z.infer<typeof runResponseSchema>;
