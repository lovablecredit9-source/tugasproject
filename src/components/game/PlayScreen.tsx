import { useMemo, useState } from "react";
import { Link, useNavigate } from "@tanstack/react-router";
import { ArrowLeft, Check, Clock, Gem, LockKeyhole, RotateCcw, Star, X, ChevronRight, Map as MapIcon, Target, ListChecks, Play, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import hero from "@/assets/characters/hero-triangle.webp.asset.json";
import { getIsland, getLevelQuestions, isLevelUnlocked, TOTAL_LEVELS, type Question } from "@/lib/game/data";
import { getLevelDef, missionText } from "@/lib/game/levels";
import { useProgress } from "@/lib/game/progress";
import { play } from "@/lib/game/sound";
import { ProgressBar, SkyClouds } from "./GameShell";
import { ExploreScene, type ExploreStats } from "./ExploreScene";
import { ShapeIcon } from "./ShapeIcon";

type Stage = "detail" | "explore" | "quiz" | "result";
type Result = { correct: number; wrong: number; stars: number; passed: boolean; earnedStars: number; earnedDiamonds: number; earnedXp: number; score: number };

function StarRow({ n, size = "md" }: { n: number; size?: "md" | "lg" }) {
  return (
    <div className={`result-stars ${size}`} aria-label={`${n} dari 3 bintang`}>
      {[1, 2, 3].map((k) => (
        <Star key={k} className={k <= n ? "on" : ""} fill="currentColor" style={{ animationDelay: `${k * 0.25}s` }} />
      ))}
    </div>
  );
}

function QuestionVisual({ q }: { q: Question }) {
  const v = q.visual;
  if (!v) return null;
  if (v.kind === "emoji") return <div className="quiz-emoji" aria-hidden="true">{v.value}</div>;
  if (v.kind === "shape") return <div className="quiz-visual"><ShapeIcon shape={v.shape} color={v.color} size={110} rotate={v.rotate} /></div>;
  return (
    <div className="quiz-visual quiz-row">
      {v.shapes.map((s, i) => (
        <ShapeIcon key={i} shape={s.shape} color={s.color} size={46} />
      ))}
    </div>
  );
}

export function PlayScreen({ level }: { level: number }) {
  const { progress, ready, finishLevel, markExplored } = useProgress();
  const navigate = useNavigate();
  const questions = useMemo(() => getLevelQuestions(level), [level]);
  const island = getIsland(level);
  const def = getLevelDef(level);
  const [stage, setStage] = useState<Stage>("detail");
  const [explore, setExplore] = useState<ExploreStats | null>(null);
  const [index, setIndex] = useState(0);
  const [chosen, setChosen] = useState<number | null>(null);
  const [firstTry, setFirstTry] = useState(true);
  const [correct, setCorrect] = useState(0);
  const [result, setResult] = useState<Result | null>(null);
  const valid = Number.isInteger(level) && level >= 1 && level <= TOTAL_LEVELS;

  if (!ready) return <section className="play-screen" aria-busy="true" />;
  if (!valid || !isLevelUnlocked(progress, level)) {
    return (
      <section className="play-screen">
        <div className="play-card play-center">
          <LockKeyhole className="play-big-icon" />
          <h1>{valid ? `Level ${level} masih terkunci` : "Level tidak ditemukan"}</h1>
          <p>{valid ? `Selesaikan Level ${level - 1} terlebih dahulu.` : "Pilih level dari Peta Petualangan."}</p>
          <Button asChild className="start-button"><Link to="/peta"><MapIcon />KE PETA</Link></Button>
        </div>
      </section>
    );
  }

  const best = progress.bestStars[String(level)] ?? 0;
  const explored = progress.explored.includes(level);
  const startQuiz = () => { setIndex(0); setChosen(null); setFirstTry(true); setCorrect(0); setStage("quiz"); };
  const restart = () => { play("button"); setResult(null); setExplore(null); setStage("explore"); };
  const toMap = () => void navigate({ to: "/peta" });

  if (stage === "explore") {
    return (
      <section className="play-screen play-wide">
        <ExploreScene
          key={`${level}-${result ? "r" : "e"}`}
          level={level}
          onExit={toMap}
          onWin={(s) => { setExplore(s); markExplored(level); startQuiz(); }}
        />
      </section>
    );
  }

  const header = (
    <div className="play-top">
      <Button asChild variant="secondary" size="icon" aria-label="Kembali ke Peta"><Link to="/peta"><ArrowLeft /></Link></Button>
      <div>
        <p className="adventure-eyebrow">{island.name}</p>
        <h1>LEVEL {level}</h1>
      </div>
    </div>
  );

  if (stage === "detail") {
    return (
      <section className="play-screen level-detail scene-enter">
        <SkyClouds />
        {header}
        <div className="play-card detail-card">
          <div className="detail-art">
            <img src={island.image} alt={`Ilustrasi ${island.name}`} className="detail-island" />
            <img src={hero.url} alt="Karakter segitiga kuning" className="detail-hero" />
          </div>
          <div className="detail-info">
            <h2>{def.place}</h2>
            <p className="detail-goal"><b>Tujuan:</b> {def.goal}</p>
            <ul className="detail-list">
              <li><Target /> <span><b>Misi:</b> {missionText(def)} ({def.count} bentuk)</span></li>
              <li><ListChecks /> <span><b>Tantangan:</b> rintangan, bendera akhir, lalu 5 soal</span></li>
              <li><Clock /> <span><b>Waktu bermain:</b> ± 3–5 menit</span></li>
              <li><Star fill="currentColor" className="star-icon" /> <span><b>Bintang terbaik:</b> {best}/3{explored ? " · eksplorasi selesai" : ""}</span></li>
            </ul>
            <StarRow n={best} />
            <div className="play-actions">
              <Button className="start-button" onClick={() => { play("button"); setStage("explore"); }}><Play />MULAI</Button>
              {explored && <Button variant="secondary" onClick={() => { play("button"); startQuiz(); }}><Sparkles />Langsung ke Kuis</Button>}
            </div>
          </div>
        </div>
      </section>
    );
  }

  if (stage === "result" && result) {
    const canNext = result.passed && level < TOTAL_LEVELS;
    return (
      <section className="play-screen scene-enter">
        <SkyClouds />
        <div className="play-card play-center result-card" role="status">
          <h1 className="result-title">{result.passed ? "LEVEL SELESAI!" : "AYO COBA LAGI!"}</h1>
          <img src={hero.url} alt="Karakter segitiga merayakan" className={`result-hero ${result.passed ? "cheer" : ""}`} />
          <StarRow n={result.stars} size="lg" />
          <div className="result-grid">
            <span><small>Skor</small><b>{result.score}</b></span>
            <span><small>Benar</small><b className="ok">{result.correct}</b></span>
            <span><small>Salah</small><b className="bad">{result.wrong}</b></span>
            <span><small>Bentuk</small><b>{explore ? `${explore.collected}/${explore.target}` : "—"}</b></span>
          </div>
          {result.passed ? (
            <p className="rewards">
              <span><Star fill="currentColor" className="star-icon" /> +{result.earnedStars}</span>
              <span><Gem className="gem-icon" /> +{result.earnedDiamonds}</span>
              <span>XP +{result.earnedXp}</span>
            </p>
          ) : <p>Jawab minimal 3 soal dengan benar untuk membuka level berikutnya.</p>}
          {result.passed && result.earnedXp === 0 && <p className="text-sm">Hadiah sudah diambil sebelumnya. Raih skor lebih tinggi untuk hadiah tambahan.</p>}
          {result.passed && level === TOTAL_LEVELS && <p><b>Selamat! Semua 30 level sudah kamu taklukkan.</b></p>}
          <div className="play-actions">
            {canNext && (
              <Button className="start-button" onClick={() => { play("button"); void navigate({ to: "/main/$level", params: { level: String(level + 1) } }); }}>
                LANJUTKAN <ChevronRight />
              </Button>
            )}
            <Button variant="secondary" onClick={restart}><RotateCcw />ULANGI</Button>
            <Button variant="secondary" onClick={toMap}><MapIcon />KEMBALI KE PETA</Button>
          </div>
        </div>
      </section>
    );
  }

  const q = questions[index]!;
  const isRight = chosen !== null && chosen === q.answer;
  const answer = (i: number) => {
    if (isRight) return;
    setChosen(i);
    if (i === q.answer) {
      play("right");
      if (firstTry) setCorrect((c) => c + 1);
    } else {
      play("wrong");
      setFirstTry(false);
    }
  };
  const next = () => {
    play("button");
    if (index + 1 < questions.length) {
      setIndex(index + 1);
      setChosen(null);
      setFirstTry(true);
      return;
    }
    const r = finishLevel(level, correct, questions.length);
    const bonus = explore ? explore.collected * 10 + explore.livesLeft * 10 : 0;
    setResult({ correct, wrong: questions.length - correct, stars: r.stars, passed: r.passed, earnedStars: r.earnedStars, earnedDiamonds: r.earnedDiamonds, earnedXp: r.earnedXp, score: correct * 100 + bonus });
    if (r.passed) play("win");
    setStage("result");
  };

  return (
    <section className="play-screen scene-enter">
      {header}
      <div className="play-card quiz-card" key={index}>
        <div className="quiz-meta">
          <span>Soal {index + 1}/{questions.length}</span>
          <span className="quiz-category">{q.category}</span>
          <span>Skor {correct}</span>
        </div>
        <ProgressBar value={index + (isRight ? 1 : 0)} total={questions.length} label="Kemajuan soal" />
        <QuestionVisual q={q} />
        <h2 className="play-question">{q.prompt}</h2>
        <div className="play-options">
          {q.options.map((o, i) => {
            const state = chosen === null ? "" : i === chosen ? (i === q.answer ? "right" : "wrong") : isRight && i === q.answer ? "right" : "";
            return (
              <Button key={o} variant="secondary" className={`play-option ${state}`} onClick={() => answer(i)} disabled={isRight && !state}>
                {o}
                {state === "right" && <Check />}
                {state === "wrong" && <X />}
              </Button>
            );
          })}
        </div>
        {chosen !== null && (
          <div className={`play-feedback ${isRight ? "ok" : "bad"}`} role="status">
            <p>{isRight ? (firstTry ? "Benar! Hebat! ✔" : "Benar! Tapi soal ini tidak dapat skor.") : "Belum tepat ✘ — coba pilih jawaban lain."}</p>
            <p className="play-explain">{q.explain}</p>
            {isRight && <Button className="start-button" onClick={next}>{index + 1 < questions.length ? "SOAL BERIKUTNYA" : "LIHAT HASIL"}<ChevronRight /></Button>}
          </div>
        )}
      </div>
    </section>
  );
}
