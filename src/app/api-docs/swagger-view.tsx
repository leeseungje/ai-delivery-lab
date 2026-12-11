"use client";

import dynamic from "next/dynamic";

const SwaggerUI = dynamic(() => import("swagger-ui-react"), {
  ssr: false,
  loading: () => <p className="docs-loading">OpenAPI 문서를 불러오는 중입니다…</p>,
});

export function SwaggerView() {
  return <SwaggerUI url="/api/openapi" deepLinking displayRequestDuration />;
}
