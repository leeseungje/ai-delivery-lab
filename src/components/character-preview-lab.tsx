"use client";

import { useEffect, useRef, useState } from "react";
import type { PointerEvent } from "react";
import { customizeResultSchema, defaultAppearance, interpretAppearance } from "@/lib/portfolio-appearance";
import type { PortfolioAppearance } from "@/lib/portfolio-appearance";

const examples = [
  { label: "고릴라 일러스트", prompt: "귀여운 아기 고릴라를 플랫 일러스트로 그려줘. 둥근 얼굴, 큰 눈, 검은 털, 연분홍 얼굴, 민트색 원형 배경. 순하고 졸린 표정." },
  { label: "인터랙티브 고릴라", prompt: "둥근 얼굴의 아기 고릴라를 인터랙티브 캐릭터로 만들어줘. 평소에 좌우로 흔들리고 눈을 깜빡여. 포인터를 따라 기울고 클릭하면 점프, 회전, 손 흔들기가 번갈아 나와. 입과 눈썹은 그대로 유지." },
  { label: "개발자 로봇", prompt: "작은 노트북을 든 둥근 로봇을 만들어줘. 남색과 민트색 플랫 일러스트로, 평소에는 떠다니다가 마우스를 올리면 눈이 커지고 클릭하면 코드 기호가 터져." },
  { label: "표정 고양이", prompt: "파스텔 색의 졸린 고양이를 그려줘. 마우스를 올리면 놀라고 클릭하면 웃는 얼굴이 돼." },
  { label: "아기 펭귄", prompt: "아기 펭귄을 만들어줘. 둥근 남색 몸통, 흰 배, 노란 부리, 투명한 배경. 평소 흔들리고 깜빡이며, 포인터 쪽으로 기울고 클릭하면 뛰었다가 착지하며 흔들려." },
];

const animals = {
  gorilla: { label: "아기 고릴라", match: /고릴라/, reaction: "점프 · 회전 · 손 흔들기" },
  robot: { label: "개발자 로봇", match: /로봇/, reaction: "눈 크게 뜨기 · 코드 기호" },
  cat: { label: "표정 고양이", match: /고양이/, reaction: "놀란 표정 · 웃는 표정" },
  penguin: { label: "아기 펭귄", match: /펭귄/, reaction: "포인터 따라보기 · 점프 착지" },
};
type Animal = keyof typeof animals;

const appearanceExamples = [
  { label: "블랙 테마", prompt: "포트폴리오 전체를 블랙 계열로 바꿔줘." },
  { label: "라벤더 + 남색 글자", prompt: "배경은 라벤더로, 글자색은 남색으로 하고 제목은 가운데로, 여백은 넓게 해줘." },
  { label: "하늘색 + 제목", prompt: '하늘색 테마로 바꾸고 제목은 "복잡한 문제를, 쓰기 쉬운 화면으로."로 해줘.' },
  { label: "움직임 줄이기", prompt: "프로필 움직임을 줄여줘." },
];
const modelExamples = [
  { label: "블랙 테마", prompt: "포트폴리오 전체를 블랙 계열로 바꿔줘." },
  { label: "차분한 밤", prompt: "첫 화면을 차분한 밤 분위기로 바꾸고, 강조색은 밝은 민트로 해줘. 제목은 조금 더 차분하고 짧게 다듬어줘." },
  { label: "따뜻한 편집 디자인", prompt: "따뜻한 모래색 바탕에 잡지처럼 제목을 가운데 두고 세리프 글꼴을 써줘. 섹션 사이에 여유를 줘." },
  { label: "간결한 소개", prompt: "첫 화면 소개를 서비스 이관과 UI 검증 경험이 드러나게 한 문장으로 바꿔줘. 제목은 현대적인 고딕체로 하고 여백은 줄여줘." },
];
const blackThemeRequest = /^(?:포트폴리오(?:전체)?(?:를|을)?)?(?:블랙|검정|검은색|차콜|다크)(?:테마|계열)?(?:으로|로)?(?:(?:변경|처리|적용)(?:해주세요|해줘|하고싶어요)|바꿔(?:주세요|줘))?$/;

type CustomizerProps = {
  appearance: PortfolioAppearance;
  aiEnabled: boolean;
  onAppearanceChange: (appearance: Partial<PortfolioAppearance>) => void;
};

function PortfolioCustomizer({ appearance, aiEnabled, onAppearanceChange }: CustomizerProps) {
  const examples = aiEnabled ? modelExamples : appearanceExamples;
  const [prompt, setPrompt] = useState(examples[0].prompt);
  const [status, setStatus] = useState("");
  const [busy, setBusy] = useState(false);

  async function applyWithModel(value: string, local: Partial<PortfolioAppearance>) {
    setBusy(true);
    setStatus("프롬프트를 읽고 화면 설정을 만드는 중입니다.");
    try {
      const response = await fetch("/api/customize", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ prompt: value, appearance }),
      });
      const body = await response.json().catch(() => null);
      if (!response.ok) {
        throw new Error(typeof body?.error === "string" ? body.error : "AI 서버가 요청을 처리하지 못했습니다.");
      }
      const result = customizeResultSchema.safeParse(body);
      if (!result.success) {
        throw new Error("AI 응답을 화면에 적용하지 못했습니다.");
      }
      onAppearanceChange({ ...result.data.changes, ...local });
      setStatus(result.data.message);
    } catch (error) {
      if (Object.keys(local).length) {
        onAppearanceChange(local);
        setStatus("AI 연결에 문제가 있어 브라우저가 해석한 설정을 적용했습니다.");
      } else {
        setStatus(error instanceof Error ? error.message : "AI 서버에 연결하지 못했습니다.");
      }
    } finally {
      setBusy(false);
    }
  }

  function apply(value: string) {
    if (busy || !value.trim()) return;
    if (blackThemeRequest.test(value.replace(/[\s.!。]+/g, ""))) {
      onAppearanceChange({ palette: "black" });
      setStatus("포트폴리오 전체에 블랙 테마를 적용했습니다.");
      return;
    }
    const changes = interpretAppearance(value);
    if (aiEnabled) {
      void applyWithModel(value, changes);
      return;
    }
    if (!Object.keys(changes).length) {
      setStatus("예를 들어 ‘배경은 베이지, 글자색은 남색, 제목은 가운데로’라고 적어 주세요.");
      return;
    }
    onAppearanceChange(changes);
    setStatus("페이지에 적용했습니다.");
  }

  return (
    <form className="character-lab-prompt portfolio-customizer" onSubmit={(event) => { event.preventDefault(); apply(prompt); }}>
      <h3>프롬프트로 포트폴리오 꾸미기</h3>
      <p id="portfolio-prompt-hint">{aiEnabled
        ? "AI가 요청을 읽고 색상, 제목과 소개 문구, 글꼴, 첫 화면 배치, 여백, 프로필 움직임을 바꿉니다. 변경은 현재 미리보기에만 적용됩니다."
        : "배경, 글자색, 강조색, 제목과 소개 문구, 글꼴, 배치, 여백, 프로필 움직임을 조합해 보세요. 제목과 소개 문구는 따옴표로 감싸 주세요."}</p>
      <label htmlFor="portfolio-prompt">이 페이지를 어떻게 바꿀까요?</label>
      <textarea id="portfolio-prompt" rows={3} maxLength={800} value={prompt} aria-describedby="portfolio-prompt-hint" disabled={busy}
        onChange={(event) => { setPrompt(event.target.value); setStatus(""); }} required />
      <div className="character-lab-examples" aria-label="페이지 꾸미기 예시">
        {examples.map((example) => <button type="button" key={example.label} disabled={busy} onClick={() => {
          setPrompt(example.prompt);
          apply(example.prompt);
        }}>{example.label}</button>)}
      </div>
      <div className="portfolio-customizer-actions">
        <button className="button button-primary" type="submit" disabled={busy}>{busy ? "적용 중…" : "페이지에 적용"}</button>
        <button className="button button-quiet" type="button" disabled={busy} onClick={() => {
          onAppearanceChange(defaultAppearance);
          setStatus("기본 디자인으로 돌아왔습니다.");
        }}>원래대로</button>
        <a href="#portfolio-home">첫 화면 보기 ↑</a>
      </div>
      <p role="status">{status}</p>
    </form>
  );
}

function makeCharacter(prompt: string) {
  const animal = (Object.keys(animals) as Animal[]).find((key) => animals[key].match.test(prompt));
  if (!animal) return null;
  const interactive = /인터랙티브|포인터|마우스|클릭|모션/.test(prompt);
  return { animal, interactive, transparent: /투명/.test(prompt) };
}

function CharacterPreview({ character }: { character: NonNullable<ReturnType<typeof makeCharacter>> }) {
  const { animal, interactive, transparent } = character;
  const [reaction, setReaction] = useState("");
  const reactionIndex = useRef(0);

  useEffect(() => {
    if (!reaction) return;
    const timer = window.setTimeout(() => setReaction(""), 700);
    return () => window.clearTimeout(timer);
  }, [reaction]);

  function follow(event: PointerEvent<HTMLButtonElement>) {
    if (event.pointerType !== "mouse" || (animal !== "gorilla" && animal !== "penguin")) return;
    const rect = event.currentTarget.getBoundingClientRect();
    event.currentTarget.style.setProperty("--character-tilt", `${((event.clientX - rect.left) / rect.width - .5) * 18}deg`);
  }

  function react() {
    const moves = animal === "gorilla" ? ["jump", "spin", "wave"] : [{ robot: "burst", cat: "smile", penguin: "hop" }[animal]];
    setReaction(moves[reactionIndex.current % moves.length]);
    reactionIndex.current += 1;
  }

  const figure = (
    <span className="character-follow" aria-hidden="true">
      <span className="character-illustration" data-reaction={reaction || undefined} onAnimationEnd={(event) => {
        if (event.target === event.currentTarget) setReaction("");
      }}>
        <span className="character-body" />
        <span className="character-hand" />
        <span className="character-head">
          <span className="character-ear" /><span className="character-ear" />
          <span className="character-face"><i /><i /><b /></span>
        </span>
        {animal === "robot" && <span className="character-laptop">&lt;/&gt;</span>}
        {reaction === "burst" && <span className="character-code">{"{ }   </>   *"}</span>}
      </span>
    </span>
  );

  return (
    <figure className="character-card" data-animal={animal} data-transparent={transparent} data-interactive={interactive}>
      <div className="character-stage">
        {interactive ? <button className="character-stage-button" type="button" aria-label={`${animals[animal].label} 반응 보기`}
          onPointerMove={follow} onPointerLeave={(event) => event.currentTarget.style.removeProperty("--character-tilt")} onClick={react}>
          {figure}
        </button> : figure}
      </div>
      <figcaption role="status"><strong>{animals[animal].label}</strong><span>{interactive ? animals[animal].reaction : "정지 일러스트"}</span></figcaption>
    </figure>
  );
}

export function CharacterPreviewLab({ aiImages, onGuideImageChange, hasCustomGuide, ...customizer }: CustomizerProps & {
  aiImages: boolean;
  onGuideImageChange: (image: Blob | null) => void;
  hasCustomGuide: boolean;
}) {
  const [prompt, setPrompt] = useState(examples[0].prompt);
  const [character, setCharacter] = useState(() => makeCharacter(examples[0].prompt));
  const [generation, setGeneration] = useState(0);
  const [error, setError] = useState("");
  const [image, setImage] = useState<{ url: string; prompt: string; file: Blob } | null>(null);
  const [generating, setGenerating] = useState(false);
  const previewRef = useRef<HTMLElement>(null);

  useEffect(() => () => { if (image) URL.revokeObjectURL(image.url); }, [image]);

  useEffect(() => {
    const preview = previewRef.current;
    if (generation && preview && preview.getBoundingClientRect().top > window.innerHeight - 140) {
      preview.scrollIntoView({ block: "start", behavior: "instant" });
    }
  }, [generation]);

  function generate(value: string) {
    const next = makeCharacter(value);
    setError(next ? "" : "브라우저 예시는 고릴라, 로봇, 고양이, 펭귄을 지원합니다. 다른 캐릭터는 AI 이미지 생성을 이용해 주세요.");
    if (!next) return;
    setImage(null);
    setCharacter(next);
    setGeneration((current) => current + 1);
  }

  async function generateImage() {
    if (!prompt.trim() || generating) return;
    setGenerating(true);
    setError("");
    setImage(null);
    try {
      const response = await fetch("/api/character-image", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ prompt }),
      });
      if (!response.ok) {
        const body = await response.json().catch(() => null);
        setError(typeof body?.error === "string" ? body.error : "이미지를 생성하지 못했습니다.");
        return;
      }
      if (response.headers.get("Content-Type") !== "image/jpeg") throw new Error("Invalid image");
      const file = await response.blob();
      setImage({ url: URL.createObjectURL(file), prompt: prompt.trim(), file });
      setGeneration((current) => current + 1);
    } catch {
      setError("이미지 생성 서버에 연결하지 못했습니다.");
    } finally {
      setGenerating(false);
    }
  }

  return (
    <section className="lab-section wrap" id="lab" aria-labelledby="character-lab-title">
      <div className="section-heading">
        <div><p className="eyebrow"><span>05</span> INTERACTIVE DEMO</p><h2 id="character-lab-title">프롬프트로 캐릭터 만들기</h2></div>
        <p>브라우저 예시로 움직임을 살펴보거나 AI로 원하는 캐릭터의 정지 일러스트를 만들어 보세요.</p>
      </div>
      <div className="character-lab-grid">
        <form className="character-lab-prompt" onSubmit={(event) => { event.preventDefault(); generate(prompt); }}>
          <label htmlFor="character-prompt">어떤 캐릭터를 만들까요?</label>
          <textarea id="character-prompt" rows={5} maxLength={600} value={prompt} aria-describedby="character-prompt-hint" disabled={generating}
            onChange={(event) => { setPrompt(event.target.value); setError(""); }} required />
          <p id="character-prompt-hint">{aiImages
            ? "예를 들어 ‘노란 장화를 신은 닭’을 입력해 보세요. 한국어 요청은 텍스트 모델이 영어 이미지 설명으로 바꾸고, Cloudflare가 그림을 생성합니다."
            : "AI 이미지 생성은 서버 연결을 기다리고 있습니다. 고릴라·로봇·고양이·펭귄의 브라우저 예시를 체험할 수 있습니다."}</p>
          <div className="character-lab-examples" aria-label="예시 프롬프트">
            {examples.map((example) => <button type="button" key={example.label} disabled={generating} onClick={() => {
              setPrompt(example.prompt);
              generate(example.prompt);
            }}>{example.label}</button>)}
          </div>
          <div className="portfolio-customizer-actions">
            <button className="button button-primary" type="button" disabled={!aiImages || generating} onClick={() => void generateImage()}>{generating ? "이미지 생성 중…" : "AI 이미지 생성"}</button>
            <button className="button button-quiet" type="submit" disabled={generating}>브라우저 캐릭터 만들기</button>
          </div>
          <p className="sr-only" role="status">{generating ? "캐릭터 일러스트를 생성하는 중입니다." : ""}</p>
          {error && <p className="character-lab-error" role="alert">{error}</p>}
        </form>
        <section className="character-lab-preview" ref={previewRef} aria-label="캐릭터 미리보기" aria-busy={generating}>
          {image ? <figure className="character-card">
            {/* eslint-disable-next-line @next/next/no-img-element -- The result is a temporary browser blob. */}
            <img className="generated-character" src={image.url} alt="프롬프트로 생성한 캐릭터 일러스트" />
            <figcaption role="status"><strong>AI 생성 일러스트</strong><span className="generated-character-prompt">{image.prompt}</span></figcaption>
            <button className="button button-quiet character-use-guide" type="button" onClick={() => onGuideImageChange(image.file)}>이 캐릭터를 가이드로 쓰기</button>
          </figure> : generating ? (
            <div className="character-generating">
              <div className="character-generating-art" aria-hidden="true">
                <span className="character-generating-frame"><i /></span>
              </div>
              <strong>캐릭터를 그리고 있어요</strong>
              <p>{prompt.trim()}</p>
            </div>
          ) : character && <CharacterPreview key={generation} character={character} />}
        </section>
      </div>
      {hasCustomGuide && <button className="button button-quiet character-use-guide" type="button" onClick={() => onGuideImageChange(null)}>기본 가이드로 돌아가기</button>}
      <PortfolioCustomizer {...customizer} />
    </section>
  );
}
