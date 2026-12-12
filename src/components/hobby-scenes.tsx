"use client";

import { useState } from "react";
import Image from "next/image";

const hobbies = [
  {
    id: "exercise", label: "운동", action: "다른 운동 분위기",
    icon: "↗",
    guide: "일단 운동화부터! 오늘은 어떻게 움직여 볼까?",
    notes: [
      ["운동을 시작할 때","처음부터 속도를 내기보다 걷거나 뛰면서 몸을 깨우는 시간이에요."],
      ["나만의 페이스","기록을 잠시 내려놓고 몸이 가벼워지는 데 집중해요."],
    ],
    scenes: [
      ["가볍게 몸 풀기", "오늘은 기록 대신 몸이 가벼워지는 느낌에 집중해 보는 날."],
      ["한 바퀴 더", "하던 걸 멈추고 운동화 끈을 묶는 순간부터 기분이 달라져요."],
      ["나만의 페이스", "다른 사람 속도는 내려놓고, 내 속도로 움직이는 시간."],
    ],
  },
  {
    id: "movie", label: "영화", action: "다른 영화 장르",
    icon: "◩",
    guide: "불 끄고 재생! 오늘은 어떤 이야기 속으로 들어가 볼까?",
    notes: [
      ["오늘의 상영관","웃고 싶은 날엔 코미디, 이야기 속에 푹 빠지고 싶은 날엔 미스터리. 기분에 따라 골라요."],
      ["엔딩 이후","보고 난 뒤에도 자꾸 떠오르는 장면이 있으면, 그 영화는 오래 기억에 남아요."],
    ],
    scenes: [
      ["미스터리", "한 장면만 더 보려다가, 결국 범인이 나올 때까지 보게 되는 영화."],
      ["코미디", "줄거리보다 웃긴 한 장면이 더 오래 기억나는 영화."],
      ["SF", "엔딩이 끝난 뒤에도 ‘그 세계라면 어떨까?’ 생각하게 되는 영화."],
    ],
  },
  {
    id: "music", label: "음악 감상", action: "다른 음악 분위기",
    icon: "♫",
    guide: "한 곡만 더 듣고 가자. 오늘 분위기에 어울리는 걸 골라 봐.",
    notes: [
      ["움직일 때","운동이나 드라이브를 할 때는 박자가 선명한 한 곡으로도 분위기가 달라져요."],
      ["쉬고 싶을 때","하던 일을 멈추고 한 곡을 처음부터 끝까지 듣는 것도 꽤 좋은 휴식이에요."],
    ],
    scenes: [
      ["말이 필요 없는 음악", "조용히 생각을 정리할 때 배경처럼 흐르는 연주곡."],
      ["리듬 타는 저녁", "가만히 있어도 한쪽 발이 먼저 박자를 타는 음악."],
      ["한 곡만 더", "다른 곡으로 넘어가기 전에 한 번 더 듣고 싶은 노래."],
    ],
  },
  {
    id: "drive", label: "드라이브", action: "다른 드라이브 장면",
    icon: "⌁",
    guide: "노을길이 좋을까, 도시의 밤이 좋을까? 창밖 풍경을 골라 봐.",
    notes: [
      ["창밖 구경","같은 길도 해가 질 때와 가로등이 켜질 때 느낌이 달라요."],
      ["길 위의 음악","목적지에 도착해도 좋아하는 노래가 나오면 마지막 소절까지 듣고 내리고 싶어져요."],
    ],
    scenes: [
      ["노을빛 도로", "하늘이 분홍빛으로 물들 때, 창밖 풍경을 천천히 바라보는 길."],
      ["도시의 밤", "차창 너머로 불빛이 이어지는, 낮과는 다른 도시."],
      ["초록이 많은 길", "건물 사이를 벗어나 나무와 하늘이 길게 보이는 풍경."],
    ],
  },
] as const;

export function HobbyScenes() {
  const [selection, setSelection] = useState({ hobby: 0, scene: 0 });
  const [stamps, setStamps] = useState<string[]>([]);
  const [greetings, setGreetings] = useState(0);
  const hobby = hobbies[selection.hobby];
  const [title, description] = hobby.scenes[selection.scene];
  const stamped = stamps.includes(hobby.id);
  const complete = stamps.length === hobbies.length;
  const basePath = process.env.NEXT_PUBLIC_BASE_PATH ?? "";

  function surprise() {
    const offset = 1 + Math.floor(Math.random() * (hobbies.length - 1));
    const index = (selection.hobby + offset) % hobbies.length;
    setSelection({ hobby: index, scene: Math.floor(Math.random() * hobbies[index].scenes.length) });
    setGreetings(0);
  }

  return (
    <section className="hobby-explorer" aria-label="취미 둘러보기">
      <div className="hobby-guide" data-cheer={complete}>
        <button className="hobby-guide-avatar" type="button" aria-label="취미 가이드 인사시키기" onClick={() => setGreetings((current) => current + 1)}>
          <Image key={greetings} src={`${basePath}/profile-avatar.png`} alt="" width={76} height={76} className={greetings ? "hobby-guide-hop" : undefined} unoptimized />
        </button>
        <div role="status">
          <strong>{complete ? "스탬프 투어 완료! ✦" : "취미 가이드"}</strong>
          <p>{complete ? "네 가지 취미를 전부 둘러봤네! 함께 놀아줘서 고마워." : greetings % 2 ? "반가워! 장면을 구경하고 스탬프도 찍어 봐." : hobby.guide}</p>
        </div>
      </div>
      <div className="hobby-controls">
        <div className="hobby-options" aria-label="취미 선택" role="group">
          {hobbies.map((option, hobbyIndex) => (
            <button key={option.id} type="button" aria-pressed={selection.hobby === hobbyIndex} onClick={() => {
              if (selection.hobby !== hobbyIndex) {
                setSelection({ hobby: hobbyIndex, scene: 0 });
                setGreetings(0);
              }
            }}><span aria-hidden="true">{option.icon}</span> {option.label}</button>
          ))}
        </div>
        <button className="hobby-surprise" type="button" onClick={surprise}>랜덤으로 골라보기 <span aria-hidden="true">↻</span></button>
      </div>
      <div className="hobby-scene" data-hobby={hobby.id} data-variant={selection.scene}>
        <div className="hobby-scene-copy">
          <div role="status">
            <span className="hobby-scene-label">{hobby.label}</span>
            <h2>{title}</h2>
            <p>{description}</p>
          </div>
          <button className="hobby-scene-next" type="button" onClick={() => {
            setSelection((current) => ({ ...current, scene: (current.scene + 1) % hobby.scenes.length }));
          }}>{hobby.action} <span aria-hidden="true">→</span></button>
        </div>
        <div className="hobby-art" key={`${hobby.id}-${selection.scene}`} aria-hidden="true">
          <div className="hobby-shape"><i /><i /><i /></div>
        </div>
      </div>
      <div className="hobby-notes" key={hobby.id}>
        {hobby.notes.map(([heading, note]) => (
          <details key={heading} className="hobby-note">
            <summary><span>{heading}</span><span className="hobby-note-toggle" aria-hidden="true" /></summary>
            <p>{note}</p>
          </details>
        ))}
      </div>
      <aside className="hobby-passport" aria-label="취미 스탬프">
        <div>
          <h2>취미 스탬프 <span role="status">{stamps.length}/{hobbies.length}</span></h2>
          <ul>
            {hobbies.map((option) => (
              <li key={option.id} data-stamped={stamps.includes(option.id)} aria-label={`${option.label} ${stamps.includes(option.id) ? "완료" : "미수집"}`}>
                <span aria-hidden="true">{stamps.includes(option.id) ? "✓" : option.icon}</span>
                {option.label}
              </li>
            ))}
          </ul>
        </div>
        <button type="button" disabled={stamped} onClick={() => setStamps((current) => current.includes(hobby.id) ? current : [...current, hobby.id])}>
          {hobby.label} {stamped ? "스탬프 완료" : "스탬프 찍기"}
        </button>
      </aside>
    </section>
  );
}
