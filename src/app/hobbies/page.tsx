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
          <h1 id="hobbies-title">일이 끝나면,<br />이렇게 쉬어요<span>.</span></h1>
          <p>몸을 움직이고, 영화 한 편 보고, 음악을 들으며 달려요. 궁금한 취미부터 골라 보세요.</p>
        </header>
        <HobbyScenes />
      </section>
    </main>
  );
}
