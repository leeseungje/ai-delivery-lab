"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState, type KeyboardEvent } from "react";
import { HobbyPanels, type HobbyId } from "./hobby-panels";

const greetings = {
    workout: ["하루는 운동으로 열어요.", "평일 아침 유산소 1시간이 기본 루틴이에요."],
    movie:   ["주말엔 집에서 영화 한 편.", "기분 따라 고르는 게 포인트예요."],
    music:   ["음악은 늘 배경에 있어요.", "운동할 때도, 드라이브할 때도요."],
    drive:   ["가끔은 달리는 게 휴식이에요.", "음악 틀고 천천히 가는 드라이브예요."],
    travel:  ["가끔은 훌쩍 떠나기도 해요.", "빡빡한 일정보다 여유 있는 여행파예요."],
    game:    ["주말엔 게임으로 몰입해요.", "영화와 번갈아 맡는 쉼 담당이에요."]
  } satisfies Record<HobbyId, [string, string]>;
const hobbyIds = Object.keys(greetings) as HobbyId[];
const portraits = {
  workout: "운동복과 헤어밴드를 착용한 고릴라",
  movie: "팝콘을 든 고릴라",
  music: "헤드폰을 쓴 고릴라",
  drive: "선글라스를 쓰고 운전대를 잡은 고릴라",
  travel: "모자와 배낭을 챙긴 고릴라",
  game: "게임 컨트롤러를 든 고릴라",
} satisfies Record<HobbyId, string>;
const reactionLines = [
    ["점프 한 번!", "몸만 움직여요. 표정은 그대로예요."],
    ["흔들흔들!", "가이드를 눌러 줘서 고마워요."],
    ["꾸벅, 인사!", "취미 구경 천천히 하고 가세요."]
  ];
const reactionClasses = ["react-jump", "react-wiggle", "react-bow"];

export function HobbyScenes() {
  const [active, setActive] = useState<HobbyId>("workout");
  const [speech, setSpeech] = useState(["안녕! 나는 취미 가이드야.", "아래 탭을 눌러 봐. 취미마다 한마디씩 소개해 줄게.", "취미를 고르면 내 모습도 바뀌어요."]);
  const [bubbleId, setBubbleId] = useState(0);
  const guide = useRef<HTMLButtonElement>(null);
  const nextReaction = useRef(0);
  const basePath = process.env.NEXT_PUBLIC_BASE_PATH ?? "";

  useEffect(() => {
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    function follow(event: PointerEvent) {
      const button = guide.current;
      if (!button || motion.matches || event.pointerType !== "mouse") return;
      const rect = button.getBoundingClientRect();
      if (rect.bottom < 0 || rect.top > window.innerHeight) return;
      const x = (event.clientX - rect.left - rect.width / 2) / window.innerWidth;
      const y = (event.clientY - rect.top - rect.height / 2) / window.innerHeight;
      button.style.translate = `${(x * 12).toFixed(1)}px ${(y * 7).toFixed(1)}px`;
    }
    document.addEventListener("pointermove", follow);
    return () => document.removeEventListener("pointermove", follow);
  }, []);

  function say(lines: string[]) {
    setSpeech(lines);
    setBubbleId((current) => current + 1);
  }

  function selectTab(id: HobbyId) {
    if (id === active) return;
    setActive(id);
    say(greetings[id]);
  }

  function moveTab(event: KeyboardEvent<HTMLElement>) {
    const index = hobbyIds.indexOf(active);
    let next: HobbyId;
    switch (event.key) {
      case "ArrowRight": next = hobbyIds[(index + 1) % hobbyIds.length]; break;
      case "ArrowLeft": next = hobbyIds[(index + hobbyIds.length - 1) % hobbyIds.length]; break;
      case "Home": next = hobbyIds[0]; break;
      case "End": next = hobbyIds[hobbyIds.length - 1]; break;
      default: return;
    }
    event.preventDefault();
    selectTab(next);
    event.currentTarget.querySelector<HTMLButtonElement>(`#tab-${next}`)?.focus();
  }

  function react() {
    const button = guide.current;
    if (!button) return;
    const index = nextReaction.current;
    button.classList.remove(...reactionClasses);
    void button.offsetWidth;
    button.classList.add(reactionClasses[index]);
    say(reactionLines[index]);
    nextReaction.current = (index + 1) % reactionClasses.length;
  }

  return (
    <div className="hobby-wrap">
      <Link className="hobby-home" href="/">← 포트폴리오</Link>
      <header className="hobby-hero">
        <div>
      <h1>일 밖에서는,<br /><em>이렇게</em> 쉬고 움직여요</h1>
      <p>거창한 취미 자랑이 아니라, 평일과 주말을 채우는 일상의 기록입니다. 아침 운동으로 하루를 열고, 주말에는 집에서 영화와 음악으로 쉬고, 가끔 드라이브와 여행으로 환기하고, 게임으로 몰입하는 — 평범하지만 꾸준히 이어 가는 여섯 가지 취미를 소개합니다.</p>
      <div className="hero-tags">
        <span className="htag">평일 아침 · <b>운동으로 시작</b></span>
        <span className="htag">주말 · <b>집에서 쉬는 편</b></span>
        <span className="htag">환기 · <b>드라이브와 여행</b></span>
        <span className="htag">몰입 · <b>영화와 게임</b></span>
      </div>
    </div>

        <div className="guide-stage">
          <div role="status" className="bubble" key={bubbleId} data-pop={bubbleId > 0}>
            {speech[0]}{speech.length === 3 && <span> {speech[1]}</span>}
            <small>{speech.at(-1)}</small>
          </div>
          <button type="button" className="gorilla-wrap" ref={guide} aria-label="취미 가이드 누르기" onClick={react}>
            <Image
              src={`${basePath}/hobbies/${active}.webp`}
              alt={portraits[active]}
              width={220}
              height={220}
              loading="eager"
              unoptimized
            />
            {active !== "drive" && <>
              <span className="lid left" aria-hidden="true" />
              <span className="lid right" aria-hidden="true" />
            </>}
          </button>
          <div className="gorilla-shadow" aria-hidden="true" />
        </div>
      </header>
      <nav className="tabs" role="tablist" aria-label="취미 선택" onKeyDown={moveTab}>
    <button type="button" className="tab" role="tab" data-hobby="workout" aria-selected={active === "workout"} tabIndex={active === "workout" ? 0 : -1} onClick={() => selectTab("workout")} id="tab-workout" aria-controls="panel-workout">
      <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M6.5 6.5v11M17.5 6.5v11M3 9v6M21 9v6M6.5 12h11" /></svg>
      운동
    </button>
    <button type="button" className="tab" role="tab" data-hobby="movie" aria-selected={active === "movie"} tabIndex={active === "movie" ? 0 : -1} onClick={() => selectTab("movie")} id="tab-movie" aria-controls="panel-movie">
      <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><rect x="3" y="5" width="18" height="14" rx="2" /><path d="M7 5v14M17 5v14M3 10h4M3 14h4M17 10h4M17 14h4" /></svg>
      영화
    </button>
    <button type="button" className="tab" role="tab" data-hobby="music" aria-selected={active === "music"} tabIndex={active === "music" ? 0 : -1} onClick={() => selectTab("music")} id="tab-music" aria-controls="panel-music">
      <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M9 18V5l12-2v13" /><circle cx="6" cy="18" r="3" /><circle cx="18" cy="16" r="3" /></svg>
      음악감상
    </button>
    <button type="button" className="tab" role="tab" data-hobby="drive" aria-selected={active === "drive"} tabIndex={active === "drive" ? 0 : -1} onClick={() => selectTab("drive")} id="tab-drive" aria-controls="panel-drive">
      <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M5 16 6.6 9.6A2 2 0 0 1 8.5 8h7a2 2 0 0 1 1.9 1.6L19 16" /><path d="M3 16h18v4h-2.5M3 20h2.5M21 20h-2.5" /><path d="M7 13h.01M17 13h.01" /></svg>
      드라이브
    </button>
    <button type="button" className="tab" role="tab" data-hobby="travel" aria-selected={active === "travel"} tabIndex={active === "travel" ? 0 : -1} onClick={() => selectTab("travel")} id="tab-travel" aria-controls="panel-travel">
      <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 21s-7-5.6-7-11a7 7 0 0 1 14 0c0 5.4-7 11-7 11z" /><circle cx="12" cy="10" r="2.6" /></svg>
      여행
    </button>
    <button type="button" className="tab" role="tab" data-hobby="game" aria-selected={active === "game"} tabIndex={active === "game" ? 0 : -1} onClick={() => selectTab("game")} id="tab-game" aria-controls="panel-game">
      <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M6 9h12a4 4 0 0 1 4 4.2c0 2-1.6 3.8-3.6 3.8-1.2 0-2-.6-2.7-1.4H8.3C7.6 16.4 6.8 17 5.6 17 3.6 17 2 15.2 2 13.2A4 4 0 0 1 6 9z" /><path d="M7 12v3M5.5 13.5h3" /><circle cx="16" cy="12.4" r=".4" /><circle cx="18" cy="14.6" r=".4" /></svg>
      게임
    </button>
  </nav>
      <HobbyPanels active={active} />
      <section className="card closing">
    <div className="mark"><svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 3" /></svg></div>
    <p><b>여섯 취미를 관통하는 건 리듬입니다.</b> 평일 아침 운동으로 몸의 리듬을 만들고, 주말에는 영화·음악·게임으로 쉬고, 드라이브와 여행으로 환기합니다. 일에서 중요하게 여기는 꾸준함과 균형이, 취미에서도 그대로 드러나는 셈이에요.</p>
  </section>
    </div>
  );
}
