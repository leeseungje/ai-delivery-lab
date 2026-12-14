import type { Metadata } from "next";
import "./globals.css";
import "swagger-ui-react/swagger-ui.css";

export const metadata: Metadata = {
  title: "이승제 — Frontend Engineer",
  description: "17년차 프론트엔드 개발자 이승제의 서비스 현대화, API 설계, AI 보조 개발과 검증 프로젝트.",
  openGraph: {
    title: "이승제 — Frontend Engineer",
    description: "복잡한 화면을 정리하고 개발 흐름을 설계합니다.",
    type: "website",
  },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="ko">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link href="https://fonts.googleapis.com/css2?family=Jua&display=swap" rel="stylesheet" />
      </head>
      <body>{children}</body>
    </html>
  );
}
