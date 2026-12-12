import { z } from "zod";

export const appearanceSchema = z.object({
  palette: z.enum(["mint", "lavender", "sky", "sand", "rose", "night", "black"]),
  accent: z.string().regex(/^#[\da-f]{6}$/i).or(z.literal("")),
  headline: z.string().trim().max(100),
  intro: z.string().trim().max(240),
  font: z.enum(["jua", "sans", "serif"]),
  layout: z.enum(["split", "centered"]),
  density: z.enum(["normal", "compact", "spacious"]),
  still: z.boolean(),
}).strict();

export const appearanceChangesSchema = appearanceSchema.partial();
export const customizeRequestSchema = z.object({
  prompt: z.string().trim().min(1).max(800),
  appearance: appearanceSchema,
}).strict();
export const customizeResultSchema = z.object({
  changes: appearanceChangesSchema,
  message: z.string().trim().min(1).max(250),
}).strict();

export type PortfolioAppearance = z.infer<typeof appearanceSchema>;
export const portfolioCopy = {
  headlineStart: "복잡한 화면을 정리하고,",
  headlineEnd: "개발 흐름을 설계합니다.",
  intro: "안녕하세요, 이승제입니다. 오래된 서비스는 다음 구조로 옮기고, 반복되는 개발 과정은 자동화해 왔습니다. AI에 일을 맡길 때도 완료 기준과 검증은 직접 챙깁니다.",
} as const;
export const defaultAppearance: PortfolioAppearance = {
  palette: "mint",
  accent: "",
  headline: "",
  intro: "",
  font: "jua",
  layout: "split",
  density: "normal",
  still: false,
};
