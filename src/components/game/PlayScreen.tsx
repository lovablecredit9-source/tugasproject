import { useMemo, useState } from "react";
import { Link, useNavigate } from "@tanstack/react-router";
import { ArrowLeft, Check, Gem, LockKeyhole, RotateCcw, Star, X, ChevronRight, Map } from "lucide-react";
import { Button } from "@/components/ui/button";
import { getIsland, getLevelQuestions, isLevelUnlocked, TOTAL_LEVELS } from "@/lib/game/data";
import { useProgress } from "@/lib/game/progress";
import { ProgressBar } from "./GameShell";

type Result = { correct: number; stars: number; passed: boolean; earnedStars: number; earnedDiamonds: number; earnedXp: number };

export function PlayScreen({ level }: { level: number }) {
  const { progress, ready, finishLevel } = useProgress();
  const navigate = useNavigate();
  const questions = useMemo(() => getLevelQuestions(level), [level]);
  const island = getIsland(level);
  const [index, setIndex] = useState(0);
  const [chosen, setChosen] = useState<number | null>(null);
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
          <Button asChild className="start-button"><Link to="/peta"><Map />KE PETA</Link></Button>
        </div>
      </section>
    );
  }

  const q = questions[index]!;
  const answer = (i: number) => {
    if (chosen !== null) return;
    setChosen(i);
    if (i === q.answer) setCorrect((c) => c + 1);
  };
  const next = () => {
    if (index + 1 < questions.length) {
      setIndex(index + 1);
      setChosen(null);
    } else {
      const r = finishLevel(level, correct, questions.length);
      setResult({ correct, stars: r.stars, passed: r.passed, earnedStars: r.earnedStars, earnedDiamonds: r.earnedDiamonds, earnedXp: r.earnedXp });
    }
  };
  const retry = () => { setIndex(0); setChosen(null); setCorrect(0); setResult(null); };

  return (
    <section className="play-screen">
      <div className="play-top">
        <Button asChild variant="secondary" size="icon" aria-label="Kembali ke Peta"><Link to="/peta"><ArrowLeft /></Link></Button>
        <div>
          <p className="adventure-eyebrow">{island.name}</p>
          <h1>LEVEL {level}</h1>
        </div>
      </div>
      {result ? (
        <div className="play-card play-center" role="status">
          <div className="result-stars" aria-label={`${result.stars} dari 3 bintang`}>
            {[1, 2, 3].map((n) => <Star key={n} className={n <= result.stars ? "on" : ""} fill="currentColor" />)}
          </div>
          <h2>{result.passed ? (result.stars === 3 ? "Sempurna!" : "Hebat, level selesai!") : "Ayo coba lagi!"}</h2>
          <p>Jawaban benar: <b>{result.correct} dari {questions.length}</b></p>
          {result.passed ? (
            <p className="rewards">
              <span><Star fill="currentColor" /> +{result.earnedStars}</span>
              <span><Gem /> +{result.earnedDiamonds}</span>
              <span>XP +{result.earnedXp}</span>
            </p>
          ) : <p>Jawab minimal 3 soal dengan benar untuk membuka level berikutnya.</p>}
          <div className="play-actions">
            {result.passed && level < TOTAL_LEVELS && (
              <Button className="start-button" onClick={() => void navigate({ to: "/main/$level", params: { level: String(level + 1) } })}>
                LEVEL {level + 1} <ChevronRight />
              </Button>
            )}
            {result.passed && level === TOTAL_LEVELS && <p><b>Selamat! Semua 30 level sudah kamu taklukkan.</b></p>}
            <Button variant="secondary" onClick={retry}><RotateCcw />Ulangi</Button>
            <Button asChild variant="secondary"><Link to="/peta"><Map />Kembali ke Peta</Link></Button>
          </div>
        </div>
      ) : (
        <div className="play-card">
          <p className="play-instruction">{index === 0 ? `Materi: ${island.theme}. Pilih jawaban yang benar!` : `Soal ${index + 1} dari ${questions.length}`}</p>
          <ProgressBar value={index + (chosen !== null ? 1 : 0)} total={questions.length} label="Kemajuan soal" />
          {q.symbol && <div className="play-symbol" aria-hidden="true">{q.symbol}</div>}
          <h2 className="play-question">{q.prompt}</h2>
          <div className="play-options">
            {q.options.map((o, i) => {
              const state = chosen === null ? "" : i === q.answer ? "right" : i === chosen ? "wrong" : "";
              return (
                <Button key={o} variant="secondary" className={`play-option ${state}`} onClick={() => answer(i)} disabled={chosen !== null && !state}>
                  {o}
                  {state === "right" && <Check />}
                  {state === "wrong" && <X />}
                </Button>
              );
            })}
          </div>
          {chosen !== null && (
            <div className="play-feedback">
              <p>{chosen === q.answer ? "Benar! 🎉" : `Belum tepat. Jawabannya: ${q.options[q.answer]}`}</p>
              <Button className="start-button" onClick={next}>{index + 1 < questions.length ? "LANJUT" : "LIHAT HASIL"}<ChevronRight /></Button>
            </div>
          )}
        </div>
      )}
    </section>
  );
}
