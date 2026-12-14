export type Season = "winter" | "spring" | "summer" | "autumn";

export type CareerEntry = {
  id: string;
  company: string;
  period: string;
  startMonth: number;
  role: string;
  headline: string;
  description: string;
  highlights: string[];
};

export const careerEntries: CareerEntry[] = [
  {
    id: "efront",
    company: "이프론트",
    period: "2009.01 — 2009.12",
    startMonth: 1,
    role: "디자인B팀 · UI 개발",
    headline: "화면을 설계하고, 웹으로 옮기다",
    description: "웹디자인과 UI 개발을 함께 맡으며 화면의 모양과 브라우저에서의 동작을 함께 익혔습니다.",
    highlights: ["웹디자인과 UI 구현", "웹 표준·접근성"],
  },
  {
    id: "alliance",
    company: "얼라이언스",
    period: "2010.01 — 2011.07",
    startMonth: 1,
    role: "MG그룹 · 주임연구원",
    headline: "많은 사용자가 쓰는 통신 서비스를 만들다",
    description: "T world와 T smartshop 등 SK텔레콤 서비스 구축·운영에 참여하며 다양한 화면과 웹 접근성 기준을 다뤘습니다.",
    highlights: ["T world·T smartshop 구축·운영", "웹 UI·접근성 작업"],
  },
  {
    id: "dragonfly",
    company: "드래곤플라이",
    period: "2011.10 — 2014.07",
    startMonth: 10,
    role: "UI개발 · 대리",
    headline: "게임 서비스의 화면을 PC와 모바일로 넓히다",
    description: "온라인 게임 포털과 회사·모바일 사이트의 구축과 운영을 맡아 서비스별 UI를 구현했습니다.",
    highlights: ["게임 포털 구축·운영", "PC·모바일 UI 개발"],
  },
  {
    id: "mcircle",
    company: "엠서클",
    period: "2014.08 — 2015.06",
    startMonth: 8,
    role: "디자인팀 · 대리",
    headline: "의료 서비스마다 다른 화면을 만들다",
    description: "병원과 의원의 신규 웹사이트 및 모바일 페이지 UI를 개발하고 웹 표준·접근성을 적용했습니다.",
    highlights: ["병·의원 웹사이트 구축", "모바일 UI·웹 접근성"],
  },
  {
    id: "zepetto",
    company: "제페토",
    period: "2015.07 — 2018.05",
    startMonth: 7,
    role: "WEB팀 · UI 개발",
    headline: "다국어 게임 포털과 반응형 화면을 구현하다",
    description: "회사 홈페이지와 글로벌 게임 포털의 UI 개발에 참여했습니다. 여러 언어와 기기에서 동작하는 화면, 모션 중심 인터랙션을 다뤘습니다.",
    highlights: ["게임 포털·브랜드 사이트", "다국어·반응형·모션 UI"],
  },
  {
    id: "com2us-platform",
    company: "게임빌컴투스플랫폼",
    period: "2018.05 — 2020.10",
    startMonth: 5,
    role: "웹개발팀 · UI 파트장",
    headline: "웹과 인게임 UI를 함께 이끌다",
    description: "HIVE 고객센터의 웹·인게임 UI와 이벤트 페이지를 개발했습니다. UI 파트장으로 구현 방향을 맞추고 결과물의 완성도를 챙겼습니다.",
    highlights: ["HIVE 고객센터 웹·인게임 UI", "UI 파트 리딩·이벤트 화면"],
  },
  {
    id: "ncsoft",
    company: "엔씨소프트",
    period: "2020.11 — 재직 중",
    startMonth: 11,
    role: "엔터프라이즈 포털개발팀 · FE 개발",
    headline: "화면 개발에서 서비스 구조와 개발 흐름까지",
    description: "사내 포털 서비스를 개발·운영하며 React와 TypeScript 기반 FE, Next.js 전환, API 연동과 레거시 개선을 맡아 왔습니다. 최근에는 AI 구현·독립 리뷰·검증 흐름도 직접 설계해 적용하고 있습니다.",
    highlights: ["사내 포털 FE 개발·운영", "서비스 현대화·AI 개발 흐름 설계"],
  },
];

export function getSeason(month: number): Season {
  if (month === 12 || month <= 2) return "winter";
  if (month <= 5) return "spring";
  if (month <= 8) return "summer";
  return "autumn";
}

export const seasonLabels: Record<Season, { name: string; weather: string; note: string }> = {
  winter: { name: "겨울", weather: "차가운 공기, 다시 걷기 시작한 길", note: "새로운 일을 배우던 때" },
  spring: { name: "봄", weather: "바람이 풀리고 화면이 넓어지던 때", note: "역할과 책임이 자라난 시기" },
  summer: { name: "여름", weather: "긴 낮처럼 작업 범위가 넓어지던 때", note: "서비스와 사용자를 더 가까이 만나다" },
  autumn: { name: "가을", weather: "쌓인 경험을 다음 구조로 옮기던 때", note: "다음 단계로 방향을 바꾸다" },
};
