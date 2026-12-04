import bentuk from "@/assets/islands/bentuk-island.webp.asset.json";
import hutan from "@/assets/islands/hutan-island.webp.asset.json";
import gunung from "@/assets/islands/segitiga-island.png.asset.json";
import danau from "@/assets/islands/danau-island.webp.asset.json";
import kastil from "@/assets/islands/kastil-island.webp.asset.json";
import { buildQuestions } from "./quiz";

export const TOTAL_LEVELS = 30;
export const LEVELS_PER_ISLAND = 6;
export const QUESTIONS_PER_LEVEL = 5;
export const XP_PER_PLAYER_LEVEL = 100;
export const MISSION_TARGET = 3;

export const islands = [
  { name: "Pulau Bentuk", theme: "Mengenal bentuk dasar", image: bentuk.url, first: 1 },
  { name: "Hutan Segi Empat", theme: "Persegi dan persegi panjang", image: hutan.url, first: 7 },
  { name: "Pegunungan Segitiga", theme: "Sisi dan sudut segitiga", image: gunung.url, first: 13 },
  { name: "Danau Lingkaran", theme: "Mengenal lingkaran", image: danau.url, first: 19 },
  { name: "Kastil Geometri", theme: "Bentuk di sekitar kita", image: kastil.url, first: 25 },
];

export const shapes = [
  { name: "Persegi", symbol: "□", sides: 4, corners: 4, example: "Ubin lantai", fact: "Keempat sisinya sama panjang." },
  { name: "Persegi panjang", symbol: "▭", sides: 4, corners: 4, example: "Papan tulis", fact: "Dua pasang sisi yang berhadapan sama panjang." },
  { name: "Segitiga", symbol: "△", sides: 3, corners: 3, example: "Rambu lalu lintas", fact: "Memiliki tiga sisi dan tiga sudut." },
  { name: "Lingkaran", symbol: "○", sides: 0, corners: 0, example: "Jam dinding", fact: "Tidak memiliki sisi lurus dan tidak memiliki sudut." },
];

export type { Question, ShapeKind, Visual } from "./quiz";

export function getIsland(level: number) {
  return islands[Math.floor((level - 1) / LEVELS_PER_ISLAND)] ?? islands[0]!;
}
export const islandIndexOf = (level: number) => Math.min(islands.length - 1, Math.floor((level - 1) / LEVELS_PER_ISLAND));

/** Lima soal per level: identifikasi, klasifikasi, ciri-ciri, sisi-sudut, kehidupan sehari-hari. */
export const getLevelQuestions = (level: number) => buildQuestions(level);

export type HistoryEntry = { level: number; correct: number; total: number; stars: number; date: string };
export type Progress = {
  name: string;
  avatar: string;
  currentLevel: number;
  completed: number[];
  bestStars: Record<string, number>;
  bestCorrect: Record<string, number>;
  explored: number[];
  muted: boolean;
  stars: number;
  diamonds: number;
  xp: number;
  history: HistoryEntry[];
};

export const newProgress = (): Progress => ({
  name: "",
  avatar: "segitiga",
  currentLevel: 1,
  completed: [],
  bestStars: {},
  bestCorrect: {},
  explored: [],
  muted: false,
  stars: 0,
  diamonds: 0,
  xp: 0,
  history: [],
});

export const playerLevel = (p: Progress) => 1 + Math.floor(p.xp / XP_PER_PLAYER_LEVEL);
export const xpInLevel = (p: Progress) => p.xp % XP_PER_PLAYER_LEVEL;

export function isLevelUnlocked(p: Progress, level: number) {
  if (level < 1 || level > TOTAL_LEVELS) return false;
  return level === 1 || p.completed.includes(level - 1);
}

export function highestUnlocked(p: Progress) {
  let n = 1;
  while (n < TOTAL_LEVELS && isLevelUnlocked(p, n + 1)) n++;
  return n;
}

/** Level tujuan MULAI PETUALANGAN: level terbuka pertama yang belum selesai. */
export function nextPlayableLevel(p: Progress) {
  for (let n = 1; n <= TOTAL_LEVELS; n++) if (isLevelUnlocked(p, n) && !p.completed.includes(n)) return n;
  return TOTAL_LEVELS;
}

export function starsFor(correct: number, total: number) {
  if (correct === total) return 3;
  if (correct >= total - 1) return 2;
  if (correct >= Math.ceil(total / 2)) return 1;
  return 0;
}

export function applyResult(p: Progress, level: number, correct: number, total: number, date = new Date().toISOString()) {
  const stars = starsFor(correct, total);
  const prevBest = p.bestStars[String(level)] ?? 0;
  const passed = stars > 0;
  const prevCorrect = p.bestCorrect[String(level)] ?? 0;
  const firstPerfect = stars === 3 && prevBest < 3;
  const next: Progress = {
    ...p,
    stars: p.stars + Math.max(0, stars - prevBest),
    diamonds: p.diamonds + (firstPerfect ? 1 : 0),
    // XP hanya untuk peningkatan skor terbaik, jadi mengulang tidak menggandakan hadiah.
    xp: p.xp + (passed ? Math.max(0, correct - prevCorrect) * 10 : 0),
    bestCorrect: passed ? { ...p.bestCorrect, [String(level)]: Math.max(prevCorrect, correct) } : p.bestCorrect,
    bestStars: { ...p.bestStars, [String(level)]: Math.max(prevBest, stars) },
    completed: passed && !p.completed.includes(level) ? [...p.completed, level].sort((a, b) => a - b) : p.completed,
    history: [...p.history, { level, correct, total, stars, date }].slice(-100),
  };
  next.currentLevel = nextPlayableLevel(next);
  return { progress: next, stars, passed, earnedStars: next.stars - p.stars, earnedDiamonds: next.diamonds - p.diamonds, earnedXp: next.xp - p.xp };
}

export function missionToday(p: Progress, today = new Date().toISOString().slice(0, 10)) {
  const perfect = new Set(p.history.filter((h) => h.stars === 3 && h.date.slice(0, 10) === today).map((h) => h.level));
  return Math.min(MISSION_TARGET, perfect.size);
}

/** Ganti nama dan avatar pemain tanpa menyentuh progres permainan. */
export function withProfile(p: Progress, name: string, avatar: string, allowed: readonly string[]): Progress {
  const clean = name.trim().slice(0, 20);
  return {
    ...p,
    name: clean || p.name,
    avatar: allowed.includes(avatar) ? avatar : p.avatar,
  };
}
