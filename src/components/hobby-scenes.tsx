"use client";

import { useState } from "react";

const hobbies = [
  {
    id: "exercise", label: "운동", action: "다른 운동 분위기",
    scenes: [
      ["가볍게 몸 풀기", "오늘은 기록 대신 몸이 가벼워지는 느낌에 집중해 보는 날."],
      ["한 바퀴 더", "하던 걸 멈추고 운동화 끈을 묶는 순간부터 기분이 달라져요."],
      ["나만의 페이스", "다른 사람 속도는 내려놓고, 내 속도로 움직이는 시간."],
    ],
  },
  {
    id: "movie", label: "영화", action: "다른 영화 장르",
    scenes: [
      ["미스터리", "한 장면만 더 보려다가, 결국 범인이 나올 때까지 보게 되는 영화."],
      ["코미디", "줄거리보다 웃긴 한 장면이 더 오래 기억나는 영화."],
      ["SF", "엔딩이 끝난 뒤에도 ‘그 세계라면 어떨까?’ 생각하게 되는 영화."],
    ],
  },
  {
    id: "music", label: "음악 감상", action: "다른 음악 분위기",
    scenes: [
      ["말이 필요 없는 음악", "조용히 생각을 정리할 때 배경처럼 흐르는 연주곡."],
      ["리듬 타는 저녁", "가만히 있어도 한쪽 발이 먼저 박자를 타는 음악."],
      ["한 곡만 더", "다른 곡으로 넘어가기 전에 한 번 더 듣고 싶은 노래."],
    ],
  },
  {
    id: "drive", label: "드라이브", action: "다른 드라이브 장면",
    scenes: [
      ["노을빛 도로", "하늘이 분홍빛으로 물들 때, 창밖 풍경을 천천히 바라보는 길."],
      ["도시의 밤", "차창 너머로 불빛이 이어지는, 낮과는 다른 도시."],
      ["초록이 많은 길", "건물 사이를 벗어나 나무와 하늘이 길게 보이는 풍경."],
    ],
  },
] as const;

export function HobbyScenes() {
  const [selection, setSelection] = useState({ hobby: 0, scene: 0 });
  const hobby = hobbies[selection.hobby];
  const [title, description] = hobby.scenes[selection.scene];

  function surprise() {
    const offset = 1 + Math.floor(Math.random() * (hobbies.length - 1));
    const index = (selection.hobby + offset) % hobbies.length;
    setSelection({ hobby: index, scene: Math.floor(Math.random() * hobbies[index].scenes.length) });
  }

  return (
    <section className="hobby-explorer" aria-label="취미 둘러보기">
      <div className="hobby-controls">
        <div className="hobby-options" aria-label="취미 선택" role="group">
          {hobbies.map((option, hobbyIndex) => (
            <button key={option.id} type="button" aria-pressed={selection.hobby === hobbyIndex} onClick={() => {
              if (selection.hobby !== hobbyIndex) setSelection({ hobby: hobbyIndex, scene: 0 });
            }}>{option.label}</button>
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
        <div className="hobby-art" key={hobby.id} aria-hidden="true">
          <div className="hobby-shape"><i /><i /><i /></div>
        </div>
      </div>
    </section>
  );
}
