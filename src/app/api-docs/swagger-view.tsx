"use client";

import dynamic from "next/dynamic";

const SwaggerUI = dynamic(() => import("swagger-ui-react"), {
  ssr: false,
  loading: () => <p className="docs-loading">OpenAPI 문서를 불러오는 중입니다…</p>,
});

export function SwaggerView() {
  const basePath = process.env.NEXT_PUBLIC_BASE_PATH ?? "";
  const isGitHubPages = process.env.NEXT_PUBLIC_GITHUB_PAGES === "true";

  return (
    <SwaggerUI
      url={`${basePath}${isGitHubPages ? "/api/openapi.json" : "/api/openapi"}`}
      deepLinking
      displayRequestDuration
    />
  );
}
