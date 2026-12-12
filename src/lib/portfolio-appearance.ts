import { z } from "zod";

export const appearanceSchema = z.object({
  palette: z.enum(["mint", "lavender", "sky", "sand", "rose", "night", "black", "white", "slate", "peach"]),
  accent: z.string().regex(/^#[\da-f]{6}$/i).or(z.literal("")),
  textColor: z.string().regex(/^#[\da-f]{6}$/i).or(z.literal("")).optional(),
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
  textColor: "",
  headline: "",
  intro: "",
  font: "jua",
  layout: "split",
  density: "normal",
  still: false,
};

const palettes = {
  mint: "민트|청록|초록|녹색|그린",
  lavender: "라벤더|연보라|보라|퍼플",
  sky: "하늘색|하늘|파랑|파란색|스카이|블루",
  sand: "모래색|모래|베이지|아이보리|크림|노랑|노란|옐로",
  rose: "로즈|분홍색|분홍|핑크|장밋빛|빨강|빨간",
  night: "남색|네이비|밤 분위기|밤",
  black: "검은색|검정색|검정|검은|블랙|차콜|다크|어두운",
  white: "화이트|흰색|하얀색|하얀",
  slate: "회색|그레이|슬레이트",
  peach: "살구|복숭아|주황|오렌지",
} as const;

const colors: Record<string, string> = {
  "밝은 민트": "#b9f4dc", "짙은 남색": "#14243b", "진한 보라": "#512b75",
  흰색: "#ffffff", 하얀색: "#ffffff", 흰: "#ffffff", 화이트: "#ffffff",
  검은색: "#111111", 검정색: "#111111", 검정: "#111111", 블랙: "#111111",
  남색: "#193452", 네이비: "#193452", 회색: "#555b61", 차콜: "#343a40",
  빨간색: "#a32638", 빨강: "#a32638", 노란색: "#ebc650", 노랑: "#ebc650",
  초록색: "#245f43", 초록: "#245f43", 청록: "#127067", 민트: "#89dbc1",
  보라색: "#67448c", 보라: "#67448c", 하늘색: "#286487", 파란색: "#224e91",
  분홍색: "#a04164", 분홍: "#a04164", 베이지: "#dfc5a0", 아이보리: "#f8f1e6",
  기본값: "", 기본: "",
};
const backgroundPattern = new RegExp(`배경|테마|바탕|계열|분위기|^\\s*(?:${Object.values(palettes).join("|")})\\s*$`);

export function interpretAppearance(prompt: string) {
  const changes: Partial<PortfolioAppearance> = {};
  let remainder = prompt.replace(/(제목|소개(?:\s*문구)?)(?:은|는|을|를)?\s*["“]([^"”\r\n]*)["”]/g, (match, label: string, copy: string) => {
    const key = label === "제목" ? "headline" : "intro";
    if (copy.trim().length > (key === "headline" ? 100 : 240)) return match;
    changes[key] = copy.trim();
    return "";
  });
  const colorPattern = `#[\\da-f]{6}(?![\\da-f])|${Object.keys(colors).join("|")}`;
  const colorRoles = "글자\\s*색|텍스트\\s*색|본문\\s*색|글씨\\s*색|글자|글씨|텍스트|본문|강조\\s*색|포인트\\s*색";
  const setColor = (role: string, color: string) => {
    const key = /강조|포인트/.test(role) ? "accent" : "textColor";
    changes[key] = color.startsWith("#") ? color : colors[color];
    return "";
  };
  remainder = remainder.replace(new RegExp(`(${colorRoles})(?:은|는|을|를|도|만)?\\s*(${colorPattern})`, "gi"), (_match, role, color) => setColor(role, color));
  remainder = remainder.replace(new RegExp(`(${colorPattern})\\s*(${colorRoles})`, "gi"), (_match, color, role) => setColor(role, color));

  const clauses = remainder.split(/[,.;。\n]|그리고|(?:바꾸고|하고|해주고)|\s+(?:와|과)\s+/);
  for (const clause of clauses) {
    if (backgroundPattern.test(clause)) {
      const palette = (Object.keys(palettes) as PortfolioAppearance["palette"][]).find((key) => new RegExp(palettes[key]).test(clause));
      if (palette) changes.palette = palette;
    }
    if (/고딕|산세리프|산[ -]세리프/.test(clause)) changes.font = "sans";
    else if (/세리프|명조/.test(clause)) changes.font = "serif";
    else if (/둥근\s*글꼴|주아/.test(clause)) changes.font = "jua";
    if (/가운데|중앙/.test(clause)) changes.layout = "centered";
    else if (/좌우\s*배치|나란히|분할/.test(clause)) changes.layout = "split";
    if (/여백|간격/.test(clause)) {
      if (/줄|좁|촘촘/.test(clause)) changes.density = "compact";
      else if (/늘|넓|여유|넉넉/.test(clause)) changes.density = "spacious";
      else if (/기본/.test(clause)) changes.density = "normal";
    }
    if (/(움직임|모션).{0,12}(줄|끄|없|멈)|정지|정적인 프로필/.test(clause)) changes.still = true;
    else if (/(움직임|모션).{0,12}(켜|재생)|다시 움직/.test(clause)) changes.still = false;
  }
  return changes;
}
