import type { Metadata } from "next";
import { HobbyScenes } from "@/components/hobby-scenes";
import { PortfolioHeader } from "@/components/portfolio-header";
import "./hobbies.css";

export const metadata: Metadata = {
  title: "취미 · 이승제",
  description: "운동, 영화, 음악 감상, 드라이브, 여행, 게임. 일 밖에서 즐기는 여섯 가지 취미를 소개합니다.",
};

export default function HobbiesPage() {
  return (
    <main className="hobbies-page">
      <PortfolioHeader current="hobbies" />
      <HobbyScenes />
    </main>
  );
}
