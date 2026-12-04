import bentuk from "@/assets/islands/bentuk-island.webp.asset.json";
import hutan from "@/assets/islands/hutan-island.webp.asset.json";
import gunung from "@/assets/islands/segitiga-island.png.asset.json";
import danau from "@/assets/islands/danau-island.webp.asset.json";
import kastil from "@/assets/islands/kastil-island.webp.asset.json";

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

export type Question = { prompt: string; symbol?: string; options: string[]; answer: number };
type Bank = { prompt: string; symbol?: string; right: string; wrong: string[] };

const banks: Bank[][] = [
  [
    { prompt: "Bentuk apakah ini?", symbol: "□", right: "Persegi", wrong: ["Segitiga", "Lingkaran"] },
    { prompt: "Bentuk apakah ini?", symbol: "△", right: "Segitiga", wrong: ["Persegi", "Lingkaran"] },
    { prompt: "Bentuk apakah ini?", symbol: "○", right: "Lingkaran", wrong: ["Persegi panjang", "Segitiga"] },
    { prompt: "Bentuk apakah ini?", symbol: "▭", right: "Persegi panjang", wrong: ["Lingkaran", "Segitiga"] },
    { prompt: "Bentuk mana yang tidak punya sudut?", right: "Lingkaran", wrong: ["Persegi", "Segitiga"] },
    { prompt: "Bentuk mana yang punya 3 sisi?", right: "Segitiga", wrong: ["Persegi", "Lingkaran"] },
    { prompt: "Bentuk mana yang punya 4 sisi sama panjang?", right: "Persegi", wrong: ["Persegi panjang", "Segitiga"] },
    { prompt: "Bentuk jam dinding biasanya adalah…", right: "Lingkaran", wrong: ["Segitiga", "Persegi panjang"] },
  ],
  [
    { prompt: "Berapa sisi persegi?", symbol: "□", right: "4", wrong: ["3", "5"] },
    { prompt: "Berapa sudut persegi panjang?", symbol: "▭", right: "4", wrong: ["2", "3"] },
    { prompt: "Sisi persegi panjangnya…", right: "Sama panjang semua", wrong: ["Tidak ada yang sama", "Hanya satu yang sama"] },
    { prompt: "Sisi persegi panjang yang berhadapan…", right: "Sama panjang", wrong: ["Selalu berbeda", "Tidak ada"] },
    { prompt: "Papan tulis berbentuk…", right: "Persegi panjang", wrong: ["Lingkaran", "Segitiga"] },
    { prompt: "Ubin lantai berbentuk…", right: "Persegi", wrong: ["Lingkaran", "Segitiga"] },
    { prompt: "Benda mana yang berbentuk persegi panjang?", right: "Pintu", wrong: ["Koin", "Rambu segitiga"] },
    { prompt: "Bentuk apakah ini?", symbol: "▭", right: "Persegi panjang", wrong: ["Persegi", "Lingkaran"] },
  ],
  [
    { prompt: "Berapa sisi segitiga?", symbol: "△", right: "3", wrong: ["4", "2"] },
    { prompt: "Berapa sudut segitiga?", symbol: "△", right: "3", wrong: ["4", "0"] },
    { prompt: "Benda mana yang berbentuk segitiga?", right: "Potongan semangka", wrong: ["Koin", "Buku"] },
    { prompt: "Atap rumah sering berbentuk…", right: "Segitiga", wrong: ["Lingkaran", "Persegi panjang"] },
    { prompt: "Bentuk apakah ini?", symbol: "▲", right: "Segitiga", wrong: ["Persegi", "Lingkaran"] },
    { prompt: "Bentuk dengan sisi paling sedikit adalah…", right: "Segitiga", wrong: ["Persegi", "Persegi panjang"] },
    { prompt: "Rambu peringatan biasanya berbentuk…", right: "Segitiga", wrong: ["Persegi panjang", "Lingkaran"] },
    { prompt: "Sisi segitiga berupa garis…", right: "Lurus", wrong: ["Melengkung", "Tidak ada"] },
  ],
  [
    { prompt: "Berapa sudut lingkaran?", symbol: "○", right: "0", wrong: ["1", "4"] },
    { prompt: "Berapa sisi lurus lingkaran?", symbol: "○", right: "0", wrong: ["2", "3"] },
    { prompt: "Benda mana yang berbentuk lingkaran?", right: "Roda sepeda", wrong: ["Buku", "Penggaris"] },
    { prompt: "Garis tepi lingkaran berbentuk…", right: "Melengkung", wrong: ["Lurus", "Bergerigi"] },
    { prompt: "Bentuk apakah ini?", symbol: "●", right: "Lingkaran", wrong: ["Persegi", "Segitiga"] },
    { prompt: "Koin uang logam berbentuk…", right: "Lingkaran", wrong: ["Persegi", "Segitiga"] },
    { prompt: "Bentuk yang bisa menggelinding adalah…", right: "Lingkaran", wrong: ["Segitiga", "Persegi"] },
    { prompt: "Piring makan biasanya berbentuk…", right: "Lingkaran", wrong: ["Segitiga", "Persegi panjang"] },
  ],
  [
    { prompt: "Bendera Indonesia berbentuk…", right: "Persegi panjang", wrong: ["Lingkaran", "Segitiga"] },
    { prompt: "Bentuk mana yang punya sudut paling banyak?", right: "Persegi", wrong: ["Segitiga", "Lingkaran"] },
    { prompt: "Pizza utuh berbentuk…", right: "Lingkaran", wrong: ["Persegi", "Segitiga"] },
    { prompt: "Layar televisi berbentuk…", right: "Persegi panjang", wrong: ["Segitiga", "Lingkaran"] },
    { prompt: "Bentuk mana yang semua sisinya lurus dan berjumlah 3?", right: "Segitiga", wrong: ["Persegi", "Lingkaran"] },
    { prompt: "Papan catur berbentuk…", right: "Persegi", wrong: ["Lingkaran", "Segitiga"] },
    { prompt: "Bentuk mana yang tidak punya sisi lurus?", right: "Lingkaran", wrong: ["Persegi panjang", "Segitiga"] },
    { prompt: "Jendela kastil sering berbentuk…", right: "Persegi panjang", wrong: ["Segitiga", "Lingkaran"] },
  ],
];

const islandShape = [
  { name: "persegi", count: 4, ask: "sudut" },
  { name: "persegi panjang", count: 4, ask: "sisi" },
  { name: "segitiga", count: 3, ask: "sudut" },
  { name: "segitiga", count: 3, ask: "sisi" },
  { name: "persegi", count: 4, ask: "sisi" },
];

/** Urutan pilihan tetap per level agar soal konsisten setelah dimuat ulang. */
function arrange(right: string, wrong: string[], seed: number): string[] {
  const all = [right, ...wrong];
  const r = seed % all.length;
  return [...all.slice(r), ...all.slice(0, r)];
}

export function getIsland(level: number) {
  return islands[Math.floor((level - 1) / LEVELS_PER_ISLAND)] ?? islands[0]!;
}

export function getLevelQuestions(level: number): Question[] {
  const islandIndex = Math.floor((level - 1) / LEVELS_PER_ISLAND);
  const j = (level - 1) % LEVELS_PER_ISLAND;
  const bank = banks[islandIndex] ?? banks[0]!;
  const picked: Question[] = [];
  for (let q = 0; q < QUESTIONS_PER_LEVEL - 1; q++) {
    const item = bank[(j + q * 2) % bank.length]!;
    const options = arrange(item.right, item.wrong, level + q);
    picked.push({ prompt: item.prompt, ...(item.symbol ? { symbol: item.symbol } : {}), options, answer: options.indexOf(item.right) });
  }
  // Soal hitung khusus level: jumlah benda berbeda di tiap level.
  const n = j + 2;
  let prompt: string;
  let right: number;
  if (islandIndex === 3) {
    prompt = `Ada ${n} sepeda. Setiap sepeda punya 2 roda lingkaran. Berapa jumlah rodanya?`;
    right = n * 2;
  } else {
    const s = islandShape[islandIndex]!;
    prompt = `Ada ${n} ${s.name}. Berapa jumlah semua ${s.ask}nya?`;
    right = n * s.count;
  }
  const options = arrange(String(right), [String(right + 1), String(right - 1)], level);
  picked.push({ prompt, options, answer: options.indexOf(String(right)) });
  return picked;
}

export type HistoryEntry = { level: number; correct: number; total: number; stars: number; date: string };
export type Progress = {
  name: string;
  avatar: string;
  currentLevel: number;
  completed: number[];
  bestStars: Record<string, number>;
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
  const firstPerfect = stars === 3 && prevBest < 3;
  const next: Progress = {
    ...p,
    stars: p.stars + Math.max(0, stars - prevBest),
    diamonds: p.diamonds + (firstPerfect ? 1 : 0),
    xp: p.xp + (passed ? correct * 10 : 0),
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
