import type { Metadata } from "next";
import "./globals.css";
import "swagger-ui-react/swagger-ui.css";

export const metadata: Metadata = {
  title: "AI Delivery Lab — Human-led, AI-assisted delivery",
  description: "요구사항 분석, 독립 리뷰, 검증 계획을 보여주는 안전한 AI 개발 오케스트레이션 데모.",
  openGraph: {
    title: "AI Delivery Lab",
    description: "AI가 만든 결과를 다시 확인하는 개발 흐름",
    type: "website",
  },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="ko">
      <body>{children}</body>
    </html>
  );
}
