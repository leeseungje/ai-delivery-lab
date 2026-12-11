import Link from "next/link";
import { SwaggerView } from "./swagger-view";

export default function ApiDocsPage() {
  const isGitHubPages = process.env.NEXT_PUBLIC_GITHUB_PAGES === "true";

  return (
    <main className={`docs-shell${isGitHubPages ? " docs-static" : ""}`}>
      <header className="docs-header">
        <Link className="brand" href="/">
          <span className="brand-mark">A<span>·</span>D</span>
          <span className="brand-name">AI DELIVERY LAB</span>
        </Link>
        <Link className="button button-quiet" href="/">← 실험실로 돌아가기</Link>
      </header>
      <div className="docs-title">
        <p className="eyebrow"><span>API REFERENCE</span> OPENAPI 3.0</p>
        <h1>요청 계약과 실행 결과</h1>
        <p>입력 검증, 파이프라인 실행, 응답 스키마를 Swagger UI에서 확인할 수 있습니다.</p>
        {process.env.NEXT_PUBLIC_GITHUB_PAGES === "true" && (
          <p className="docs-static-note">정적 포트폴리오에서는 API 계약만 확인할 수 있습니다. 실행형 API는 저장소를 실행할 때 사용할 수 있습니다.</p>
        )}
      </div>
      <section className="swagger-wrap" aria-label="Swagger API 문서">
        <SwaggerView />
      </section>
    </main>
  );
}
