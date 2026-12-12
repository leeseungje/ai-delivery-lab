"use client";

import { useState } from "react";

const exampleReason = "팀 행사에 사용할 물품 구매 비용을 신청합니다.";
const variants = [
  { id: "cleared", label: "A" },
  { id: "preserved", label: "B" },
] as const;
type Variant = typeof variants[number]["id"];
type Attempt = { reason: string; status: "ready" | "failed" | "saved" };
const initialAttempts: Record<Variant, Attempt> = {
  cleared: { reason: exampleReason, status: "ready" },
  preserved: { reason: exampleReason, status: "ready" },
};

export function FrontendMission() {
  const [attempts, setAttempts] = useState(initialAttempts);
  const compared = variants.every(({ id }) => attempts[id].status !== "ready");

  function save(id: Variant) {
    setAttempts((current) => {
      const attempt = current[id];
      if (!attempt.reason.trim() || attempt.status === "saved") return current;
      const next: Attempt = attempt.status === "ready"
        ? { reason: id === "preserved" ? attempt.reason : "", status: "failed" }
        : { ...attempt, status: "saved" };
      return { ...current, [id]: next };
    });
  }

  return (
    <section id="frontend-mission" className="frontend-mission wrap" aria-labelledby="mission-title" tabIndex={-1}>
      <div className="section-heading">
        <h2 id="mission-title">30초 프론트엔드 미션</h2>
        <p>두 신청서의 저장 버튼을 눌러 보세요. 첫 저장을 실패하도록 설정했습니다.</p>
      </div>
      <div className="mission-grid">
        {variants.map(({ id, label }) => {
          const { reason, status } = attempts[id];
          return (
            <form className="mission-card" key={id} aria-labelledby={`mission-${id}-title`} onSubmit={(event) => {
              event.preventDefault();
              save(id);
            }}>
              <h3 id={`mission-${id}-title`}><span>{label}</span>비용 신청서</h3>
              <label htmlFor={`mission-${id}-reason`}>신청 사유</label>
              <textarea id={`mission-${id}-reason`} rows={2} maxLength={240} required readOnly={status === "saved"} value={reason}
                onChange={(event) => {
                  const value = event.target.value;
                  setAttempts((current) => ({ ...current, [id]: { ...current[id], reason: value } }));
                }} />
              <div className="mission-feedback" role="status">
                {status === "failed" && (
                  <p className="mission-error">{id === "preserved"
                    ? "저장에 실패했어요. 입력 내용은 그대로 있으니 다시 저장해 보세요."
                    : "저장에 실패했어요. 신청 사유를 다시 입력해야 합니다."}</p>
                )}
                {status === "saved" && <p className="mission-success">예시 신청서를 저장했어요.</p>}
              </div>
              <button className="button button-primary" type="submit" disabled={!reason.trim() || status === "saved"}>
                {status === "failed" ? "다시 저장" : status === "saved" ? "저장 완료" : "저장"}
              </button>
            </form>
          );
        })}
      </div>
      <div className="mission-summary">
        <p aria-live="polite">{compared
          ? "같은 저장 오류라도 입력값을 보존하면 사용자가 다시 작성할 필요가 없습니다. 요청이 실패하면 오류를 안내하고, 성공했을 때만 입력 상태를 정리하는 방식으로 구현할 수 있어요."
          : "두 화면에서 저장을 시도하면 차이가 생기는 이유를 확인할 수 있어요."}</p>
        <button className="button button-quiet" type="button" onClick={() => setAttempts(initialAttempts)}>처음부터 다시</button>
      </div>
    </section>
  );
}
