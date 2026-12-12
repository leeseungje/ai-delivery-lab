import type { Metadata } from "next";
import Link from "next/link";
import { HobbyScenes } from "@/components/hobby-scenes";
import "./hobbies.css";

export const metadata: Metadata = {
  title: "취미 · 이승제",
  description: "운동, 영화, 음악 감상, 드라이브. 쉬는 시간에 즐기는 네 가지를 둘러보세요.",
};

export default function HobbiesPage() {
  return (
    <main className="hobbies-page">
      <header className="topbar">
        <Link className="brand" href="/" aria-label="이승제 포트폴리오 홈">
          <span className="brand-mark">SL</span><span className="brand-name">SEUNGJE LEE</span>
        </Link>
        <nav className="hobbies-nav" aria-label="주요 메뉴">
          <Link href="/">포트폴리오</Link>
          <Link href="/hobbies" aria-current="page">취미</Link>
        </nav>
      </header>
      <section className="hobbies-content wrap" aria-labelledby="hobbies-title">
        <header className="hobbies-intro">
          <h1 id="hobbies-title">오늘은 뭐 하고 쉴까요?</h1>
          <p>제가 쉬는 시간에 즐기는 네 가지예요. 하나 골라서 화면을 바꿔보세요.</p>
        </header>
        <HobbyScenes />
      </section>
    </main>
  );
}
