import type { CreateRunInput, RunResponse } from "@/lib/contracts";

const stageTitles = ["요구사항 분석", "작업 계획", "독립 리뷰", "검증 계획", "결과 정리"] as const;

export function makeDemoRun(input: CreateRunInput): RunResponse {
  const projectLabel = {
    portal: "Portal 화면",
    worklife: "WorkLife 신청 흐름",
    search: "통합검색 화면",
  }[input.project];
  const plan = [
    "요청을 화면 동작과 수용 조건으로 나눕니다.",
    "기존 API 계약과 재사용 가능한 UI를 먼저 확인합니다.",
    "영향 범위를 좁혀 변경안을 작성하고 사람이 승인할 지점을 표시합니다.",
  ];
  const testPlan = [
    "정상 입력과 빈 입력의 동작 확인",
    "API 오류와 로딩 상태 확인",
    "변경된 화면의 키보드 조작 및 반응형 레이아웃 확인",
  ];
  const analysis = `${projectLabel} 요청을 기능 변경으로 해석했습니다. 입력 조건, 기존 동작, 오류 상태를 구현 전에 확인해야 합니다.`;
  const summary = `요청을 바탕으로 ${projectLabel}의 작업 계획과 검증 항목을 만들었습니다. 데모 실행에서는 코드 수정이나 실제 테스트를 수행하지 않습니다. 요청 요약: ${input.request.slice(0, 90)}${input.request.length > 90 ? "…" : ""}`;
  const findings = [
    "수용 조건에 기존 화면의 예외 동작이 포함됐는지 확인해야 합니다.",
    "API 응답 스키마와 화면의 빈 상태 처리를 구현 전에 대조해야 합니다.",
    `검증 계획 ${testPlan.length}개를 실제 변경 파일 기준으로 다시 좁혀야 합니다.`,
  ];

  return {
    id: globalThis.crypto.randomUUID(),
    provider: "demo",
    createdAt: new Date().toISOString(),
    status: "needs-attention",
    stages: [
      { id: "understand", title: stageTitles[0], status: "complete", detail: analysis, items: ["요구사항을 코드 변경 전에 구조화"] },
      { id: "plan", title: stageTitles[1], status: "complete", detail: "작업 범위와 확인할 조건을 구현 전에 분리했습니다.", items: plan },
      { id: "review", title: stageTitles[2], status: "needs-attention", detail: "진행 전에 확인할 항목이 남았습니다.", items: findings },
      { id: "verify", title: stageTitles[3], status: "not-run", detail: "테스트 실행이 아니라 검증 계획만 생성했습니다.", items: testPlan },
      { id: "report", title: stageTitles[4], status: "complete", detail: summary, items: ["코드 변경 없음", "배포·외부 시스템 연동 없음"] },
    ],
    summary,
    executionNote: "현재는 가상 LLM 데모입니다. 실제 코드 수정·테스트 실행·배포는 하지 않았습니다.",
  };
}
