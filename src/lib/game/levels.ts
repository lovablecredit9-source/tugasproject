/** Isi dan peta eksplorasi 30 level. Peta dibangun deterministik dari nomor level. */
import { OBJECTS, SHAPE_KINDS, seeded, type ShapeKind } from "./quiz";

export type MissionKind = "all" | "target" | "sort" | "objects";
export type LevelDef = { place: string; goal: string; kind: MissionKind; target?: ShapeKind; count: number };

const D = (place: string, goal: string, kind: MissionKind, count: number, target?: ShapeKind): LevelDef =>
  target ? { place, goal, kind, count, target } : { place, goal, kind, count };

export const LEVEL_DEFS: LevelDef[] = [
  D("Gerbang Pulau Bentuk", "Mengenali persegi, segitiga, persegi panjang, dan lingkaran.", "all", 5),
  D("Taman Papan Bentuk", "Mencari bentuk persegi di antara bentuk lain.", "target", 4, "persegi"),
  D("Jembatan Kayu", "Melewati rintangan sambil mengumpulkan segitiga.", "target", 5, "segitiga"),
  D("Lapangan Kastil Kecil", "Mengelompokkan bentuk berdasarkan jenisnya.", "sort", 6),
  D("Pasar Pulau", "Mengenali bentuk dari benda sehari-hari.", "objects", 4, "lingkaran"),
  D("Air Terjun Bentuk", "Tantangan gabungan Pulau Bentuk.", "all", 8),
  D("Pintu Hutan Ungu", "Mengenali persegi dan keempat sisinya.", "target", 4, "persegi"),
  D("Jalur Portal Kubus", "Mencari persegi panjang di hutan.", "target", 5, "persegi panjang"),
  D("Taman Blok Warna", "Mengelompokkan persegi dan persegi panjang.", "sort", 6),
  D("Rumah Pohon", "Menemukan benda berbentuk persegi panjang.", "objects", 5, "persegi panjang"),
  D("Jalan Batu Melayang", "Menghitung sisi dan sudut segi empat.", "target", 6, "persegi"),
  D("Jantung Hutan", "Tantangan gabungan Hutan Segi Empat.", "all", 8),
  D("Kaki Gunung", "Mengenali segitiga di pegunungan.", "target", 4, "segitiga"),
  D("Perkemahan Tenda", "Mengenal jenis-jenis segitiga.", "target", 5, "segitiga"),
  D("Jalur Pinus", "Mengelompokkan segitiga dan bentuk lain.", "sort", 6),
  D("Jembatan Gantung", "Menemukan benda berbentuk segitiga.", "objects", 5, "segitiga"),
  D("Lereng Bersalju", "Menghitung keliling segitiga sederhana.", "target", 6, "segitiga"),
  D("Puncak Segitiga", "Tantangan gabungan Pegunungan Segitiga.", "all", 8),
  D("Tepi Danau Biru", "Mengenali lingkaran di sekitar danau.", "target", 4, "lingkaran"),
  D("Dermaga Bundar", "Mengenal titik pusat lingkaran.", "target", 5, "lingkaran"),
  D("Kolam Teratai", "Mengelompokkan lingkaran dan bentuk lain.", "sort", 6),
  D("Cincin Ungu", "Menemukan benda berbentuk lingkaran.", "objects", 5, "lingkaran"),
  D("Jembatan Air", "Mengenal jari-jari dan diameter.", "target", 6, "lingkaran"),
  D("Pusaran Danau", "Tantangan gabungan Danau Lingkaran.", "all", 8),
  D("Gerbang Kastil", "Mengenali gabungan bangun datar.", "all", 6),
  D("Halaman Kastil", "Membandingkan persegi dan persegi panjang.", "sort", 6),
  D("Tangga Menara", "Menemukan benda berbentuk persegi.", "objects", 5, "persegi"),
  D("Menara Warna", "Mencari persegi panjang di menara.", "target", 6, "persegi panjang"),
  D("Ruang Kristal", "Mengenali ciri-ciri semua bangun datar.", "sort", 8),
  D("Singgasana Geometri", "Tantangan akhir Petualangan Bangun Datar!", "all", 10),
];

export const getLevelDef = (level: number) => LEVEL_DEFS[level - 1] ?? LEVEL_DEFS[0]!;

export function missionText(def: LevelDef) {
  if (def.kind === "target") return `Kumpulkan semua ${def.target}!`;
  if (def.kind === "objects") return `Temukan benda berbentuk ${def.target}!`;
  if (def.kind === "sort") return "Kumpulkan dan kelompokkan semua bentuk!";
  return "Kumpulkan semua bentuk!";
}

export type Mover = { axis: "x" | "y"; range: number; speed: number; phase: number };
export type Platform = { x: number; y: number; w: number; h: number; kind: "ground" | "rock" | "float" | "bridge" | "moving"; move?: Mover };
export type Hazard = { x: number; y: number; w: number; h: number; kind: "spike" | "enemy"; move?: Mover };
export type Item = { id: number; x: number; y: number; shape: ShapeKind; emoji?: string; good: boolean };
export type Decor = { x: number; y: number; kind: "tree" | "bush" | "stone" | "waterfall"; size: number };
export type LevelMap = {
  level: number;
  island: number;
  length: number;
  platforms: Platform[];
  hazards: Hazard[];
  items: Item[];
  decor: Decor[];
  checkpoints: { x: number; y: number }[];
  spawn: { x: number; y: number };
  flag: { x: number; y: number };
  target: number;
};

export const WORLD_H = 360;
/** Batas lompatan yang dijamin bisa dilewati dengan fisika di platformer.ts. */
export const MAX_GAP = 130;
export const MAX_RISE = 64;

export function buildMap(level: number): LevelMap {
  const island = Math.min(4, Math.floor((level - 1) / 6));
  const j = (level - 1) % 6;
  const def = getLevelDef(level);
  const rand = seeded(level * 7919 + 11);
  const diff = Math.min(1, (level - 1) / 29);
  const platforms: Platform[] = [];
  const hazards: Hazard[] = [];
  const decor: Decor[] = [];
  const spots: { x: number; y: number }[] = [];
  const checkpoints: { x: number; y: number }[] = [];
  const segments = 6 + island + (j >= 4 ? 1 : 0) + Math.floor(def.count / 4);
  const ground = (x: number, y: number, w: number) => platforms.push({ x, y, w, h: WORLD_H + 200 - y, kind: "ground" });

  let x = 0;
  let y = 270;
  ground(0, y, 420);
  decor.push({ x: 60, y, kind: "tree", size: 1 }, { x: 330, y, kind: "bush", size: 1 });
  spots.push({ x: 300, y: y - 50 });
  x = 420;
  for (let s = 1; s <= segments; s++) {
    const r = rand();
    const kind = r < 0.15 + diff * 0.25 ? "moving" : r < 0.35 + diff * 0.2 ? "bridge" : r < 0.85 ? "gap" : "step";
    if (kind === "gap") {
      const gap = Math.round(60 + rand() * (40 + 30 * diff));
      const rise = Math.round((rand() - 0.5) * 2 * (rand() < 0.5 ? MAX_RISE : 30));
      spots.push({ x: x + gap / 2, y: y - 75 });
      x += gap;
      y = Math.max(205, Math.min(295, y + (gap > 105 ? Math.min(rise, 20) : rise)));
    } else if (kind === "bridge") {
      const gap = Math.round(170 + rand() * 60);
      platforms.push({ x, y, w: gap, h: 14, kind: "bridge" });
      spots.push({ x: x + gap / 2, y: y - 40 });
      if (rand() < 0.35 + diff * 0.4) hazards.push({ x: x + gap / 2 - 16, y: y - 32, w: 32, h: 32, kind: "enemy", move: { axis: "x", range: gap / 2 - 30, speed: 1 + diff, phase: s } });
      x += gap;
    } else if (kind === "moving") {
      const gap = Math.round(230 + rand() * 50);
      const vertical = island === 2 && rand() < 0.5;
      const w = 100;
      platforms.push({
        x: x + gap / 2 - w / 2,
        y: y - (vertical ? 40 : 6),
        w,
        h: 16,
        kind: "moving",
        move: vertical ? { axis: "y", range: 34, speed: 1.3, phase: s } : { axis: "x", range: gap / 2 - w / 2 - 28, speed: 1.1 + diff * 0.6, phase: s },
      });
      spots.push({ x: x + gap / 2, y: y - 100 });
      x += gap;
    } else {
      y = Math.max(205, Math.min(295, y + (rand() < 0.5 ? -MAX_RISE + 10 : 50)));
    }
    const w = Math.round(300 + rand() * 220);
    ground(x, y, w);
    if (s === Math.ceil(segments / 2)) checkpoints.push({ x: x + 40, y });
    decor.push({ x: x + 30 + rand() * 60, y, kind: rand() < 0.6 ? "tree" : "bush", size: 0.8 + rand() * 0.5 });
    if (rand() < 0.3) decor.push({ x: x + w - 60, y, kind: "stone", size: 1 });
    // Rintangan di atas tanah, dijaga jauh dari tepi agar ada ruang ancang-ancang.
    let used = x + 130;
    if (w > 340 && rand() < 0.5 + diff * 0.3) {
      const h = Math.round(36 + rand() * 20);
      platforms.push({ x: used, y: y - h, w: 46, h, kind: "rock" });
      spots.push({ x: used + 23, y: y - h - 45 });
      used += 140;
    }
    if (used + 90 < x + w - 90 && rand() < 0.35 + diff * 0.4) {
      const hw = Math.round(48 + rand() * 32);
      hazards.push({ x: used, y: y - 18, w: hw, h: 18, kind: "spike" });
      spots.push({ x: used + hw / 2, y: y - 90 });
      used += hw + 60;
    } else if (diff > 0.25 && used + 160 < x + w - 40 && rand() < diff * 0.6) {
      hazards.push({ x: used + 40, y: y - 30, w: 30, h: 30, kind: "enemy", move: { axis: "x", range: 50, speed: 1.2 + diff, phase: s * 2 } });
      used += 150;
    }
    if (rand() < 0.55) {
      const fy = y - 105;
      platforms.push({ x: x + w / 2 - 55, y: fy, w: 110, h: 16, kind: "float" });
      spots.push({ x: x + w / 2, y: fy - 40 });
    }
    spots.push({ x: x + w - 50, y: y - 50 });
    if (s % 3 === 0) decor.push({ x: x + w / 2, y: y, kind: "waterfall", size: 1 });
    x += w;
  }
  const endW = 460;
  ground(x, y, endW);
  spots.push({ x: x + 120, y: y - 50 }, { x: x + 200, y: y - 50 });
  const flag = { x: x + endW - 120, y };
  decor.push({ x: x + endW - 40, y, kind: "tree", size: 1.1 });
  const length = x + endW;

  // Sebar koleksi ke titik yang dapat dicapai, merata dari awal sampai akhir.
  const pool = SHAPE_KINDS.filter((k) => island !== 1 || def.kind !== "sort" || k === "persegi" || k === "persegi panjang");
  const decoys = def.kind === "target" || def.kind === "objects" ? Math.ceil(def.count / 2) : 0;
  const total = Math.min(spots.length, def.count + decoys);
  const step = spots.length / total;
  const chosen = Array.from({ length: total }, (_, k) => spots[Math.floor(k * step + rand() * step * 0.6)] ?? spots[k]!);
  const order = chosen.map((_, k) => ({ k, r: rand() })).sort((m, n) => m.r - n.r);
  const decoyAt = new Set(order.slice(0, total - Math.min(def.count, total)).map((o) => o.k));
  const items: Item[] = chosen.map((p, k) => {
    const good = !decoyAt.has(k);
    let shape: ShapeKind;
    if (def.target) shape = good ? def.target : SHAPE_KINDS.filter((s) => s !== def.target)[k % 3]!;
    else shape = pool[k % pool.length]!;
    const item: Item = { id: k, x: p.x, y: p.y, shape, good };
    if (def.kind === "objects") item.emoji = OBJECTS[shape][k % 6]!;
    return item;
  });
  return { level, island, length, platforms, hazards, items, decor, checkpoints, spawn: { x: 60, y: 270 }, flag, target: def.count };
}
