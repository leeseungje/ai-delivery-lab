import type { Metadata } from "next";
import { CareerStory } from "@/components/career-story";

export const metadata: Metadata = {
  title: "걸어온 시간 — 이승제의 커리어",
  description: "웹 UI 개발에서 프론트엔드 서비스 구조와 개발 흐름까지, 이승제가 걸어온 커리어 이야기.",
};

export default function CareerJourneyPage() {
  return <CareerStory />;
}
