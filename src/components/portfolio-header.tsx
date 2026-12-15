import Link from "next/link";

type PortfolioPage = "home" | "hobbies" | "history";

export function PortfolioHeader({ current }: { current: PortfolioPage }) {
  const sectionHref = (id: string) => current === "home" ? `#${id}` : `/#${id}`;

  return (
    <header className="topbar">
      <Link className="brand" href="/" aria-label="이승제 포트폴리오 홈">
        <span className="brand-mark">SL</span>
        <span className="brand-name">SEUNGJE LEE <small> / FRONTEND ENGINEER</small></span>
      </Link>
      <nav className="topnav" aria-label="주요 메뉴">
        <Link href={sectionHref("projects")}>Work</Link>
        <Link href={sectionHref("roadmap")}>Roadmap</Link>
        <Link href={sectionHref("stack")}>Stack</Link>
        <Link href={sectionHref("approach")}>Approach</Link>
        <Link href="/history" aria-current={current === "history" ? "page" : undefined}>History</Link>
        <Link href="/hobbies" aria-current={current === "hobbies" ? "page" : undefined}>취미</Link>
        <Link href="/api-docs">API docs <span aria-hidden="true">↗</span></Link>
      </nav>
      <a className="top-status github-link" href="https://github.com/leeseungje" target="_blank" rel="noreferrer"><i /> GITHUB <span aria-hidden="true">↗</span></a>
    </header>
  );
}
