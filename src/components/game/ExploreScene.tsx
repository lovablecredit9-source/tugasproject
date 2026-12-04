import { useCallback, useEffect, useMemo, useRef, useState, type PointerEvent as RPointerEvent } from "react";
import { ArrowLeft, ArrowRight, ArrowUp, Heart, Pause, Play, RotateCcw, Map as MapIcon, Volume2, VolumeX } from "lucide-react";
import { Button } from "@/components/ui/button";
import hero from "@/assets/characters/hero-triangle.webp.asset.json";
import { buildMap, getLevelDef, missionText, WORLD_H, type LevelMap } from "@/lib/game/levels";
import { createWorld, platformAt, PLAYER_H, PLAYER_W, START_LIVES, stepWorld, type Input, type World } from "@/lib/game/platformer";
import { SHAPE_KINDS, type ShapeKind } from "@/lib/game/quiz";
import { play } from "@/lib/game/sound";
import { useProgress } from "@/lib/game/progress";
import { ShapeIcon } from "./ShapeIcon";

type Theme = { sky: [string, string]; grass: string; dirt: string; dirtDark: string; tree: string; trunk: string; far: string; hazard: string; flag: string };
const THEMES: Theme[] = [
  { sky: ["#6cc8ff", "#d8f3ff"], grass: "#5fd04a", dirt: "#b97a3e", dirtDark: "#8a5427", tree: "#3fae3a", trunk: "#7a4a22", far: "#9fdc9a", hazard: "#8b95a8", flag: "#ff4d5e" },
  { sky: ["#8fb7ff", "#efe1ff"], grass: "#7bd95a", dirt: "#7d5a9e", dirtDark: "#5b3f78", tree: "#a15cff", trunk: "#5a3a2a", far: "#c3a6ff", hazard: "#b04fd6", flag: "#ffc928" },
  { sky: ["#7cc4ff", "#f4fbff"], grass: "#f2f8ff", dirt: "#8b93a3", dirtDark: "#666e7d", tree: "#2f8a5a", trunk: "#5b3b22", far: "#cfe3f5", hazard: "#5f6b80", flag: "#ff8a1f" },
  { sky: ["#5fd0ff", "#d4f8ff"], grass: "#4fd39a", dirt: "#5d7bb0", dirtDark: "#3f5b8f", tree: "#2fb58f", trunk: "#5a4026", far: "#93e2e6", hazard: "#8a4fd6", flag: "#9b5cff" },
  { sky: ["#7fb0ff", "#ffe8c4"], grass: "#9be15d", dirt: "#a48a72", dirtDark: "#7a6450", tree: "#ff6b6b", trunk: "#6b5444", far: "#f3c7a6", hazard: "#6c6f8c", flag: "#2f80ff" },
];
const SHAPE_FILL: Record<ShapeKind, string> = { persegi: "#2f80ff", "persegi panjang": "#35c26b", segitiga: "#ffc928", lingkaran: "#ff5d73" };

type Particle = { x: number; y: number; vx: number; vy: number; life: number; color: string; text?: string };
type Anim = { squash: number; collect: number; winAt: number; hurtFlash: number };

function drawShape(c: CanvasRenderingContext2D, shape: ShapeKind, x: number, y: number, r: number, fill: string) {
  c.fillStyle = fill;
  c.strokeStyle = "#ffffff";
  c.lineWidth = 3;
  c.beginPath();
  if (shape === "persegi") c.roundRect(x - r, y - r, r * 2, r * 2, 3);
  else if (shape === "persegi panjang") c.roundRect(x - r * 1.35, y - r * 0.75, r * 2.7, r * 1.5, 3);
  else if (shape === "segitiga") {
    c.moveTo(x, y - r * 1.1);
    c.lineTo(x + r * 1.15, y + r * 0.85);
    c.lineTo(x - r * 1.15, y + r * 0.85);
    c.closePath();
  } else c.arc(x, y, r, 0, Math.PI * 2);
  c.fill();
  c.stroke();
}

function drawScene(c: CanvasRenderingContext2D, w: World, img: HTMLImageElement | null, cw: number, ch: number, parts: Particle[], anim: Anim) {
  const map = w.map;
  const th = THEMES[map.island] ?? THEMES[0]!;
  const s = ch / WORLD_H;
  const viewW = cw / s;
  const pl = w.player;
  const cam = Math.max(0, Math.min(map.length - viewW, pl.x + PLAYER_W / 2 - viewW * 0.38));
  const t = w.t;
  c.setTransform(1, 0, 0, 1, 0, 0);
  const g = c.createLinearGradient(0, 0, 0, ch);
  g.addColorStop(0, th.sky[0]);
  g.addColorStop(1, th.sky[1]);
  c.fillStyle = g;
  c.fillRect(0, 0, cw, ch);
  c.setTransform(s, 0, 0, s, 0, 0);

  // Awan bergerak (paralaks lambat).
  c.fillStyle = "rgba(255,255,255,0.9)";
  for (let i = 0; i < 6; i++) {
    const span = viewW + 300;
    const cx = ((i * 260 + t * 10 - cam * 0.2) % span + span) % span - 150;
    const cy = 40 + (i % 3) * 30;
    c.beginPath();
    c.arc(cx, cy, 18, 0, Math.PI * 2);
    c.arc(cx + 22, cy - 8, 22, 0, Math.PI * 2);
    c.arc(cx + 46, cy, 16, 0, Math.PI * 2);
    c.fill();
  }
  // Latar jauh sesuai tema pulau.
  c.fillStyle = th.far;
  const off = -(cam * 0.45) % 300;
  for (let x = off - 300; x < viewW + 300; x += 300) {
    c.beginPath();
    if (map.island === 2) {
      c.moveTo(x, 260); c.lineTo(x + 90, 120); c.lineTo(x + 180, 260);
      c.moveTo(x + 130, 260); c.lineTo(x + 220, 150); c.lineTo(x + 310, 260);
    } else if (map.island === 4) {
      c.rect(x + 40, 150, 40, 110); c.rect(x + 150, 120, 50, 140);
      c.moveTo(x + 35, 150); c.lineTo(x + 60, 110); c.lineTo(x + 85, 150);
      c.moveTo(x + 145, 120); c.lineTo(x + 175, 75); c.lineTo(x + 205, 120);
    } else {
      c.ellipse(x + 80, 260, 120, 70, 0, Math.PI, 0);
      c.ellipse(x + 230, 260, 90, 50, 0, Math.PI, 0);
    }
    c.fill();
    if (map.island === 2) {
      c.fillStyle = "#ffffff";
      c.beginPath(); c.moveTo(x + 70, 146); c.lineTo(x + 90, 120); c.lineTo(x + 110, 146); c.fill();
      c.fillStyle = th.far;
    }
  }
  c.translate(-cam, 0);

  // Air di dasar (lubang = jatuh ke air).
  c.fillStyle = map.island === 3 ? "#3aa8ff" : "#4fb6ff";
  c.fillRect(cam, 325, viewW, 40);
  c.strokeStyle = "rgba(255,255,255,0.6)";
  c.lineWidth = 2;
  for (let x = Math.floor(cam / 40) * 40; x < cam + viewW + 40; x += 40) {
    const y = 332 + Math.sin(t * 3 + x * 0.05) * 2;
    c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + 10, y - 4, x + 20, y); c.stroke();
  }

  const visible = (x: number, wdt: number) => x + wdt > cam - 60 && x < cam + viewW + 60;
  for (const d of map.decor) {
    if (d.kind !== "waterfall" || !visible(d.x - 20, 60)) continue;
    c.fillStyle = "#8fdcff";
    c.fillRect(d.x - 14, d.y - 170, 28, 170);
    c.fillStyle = "rgba(255,255,255,0.75)";
    for (let k = 0; k < 6; k++) {
      const yy = d.y - 170 + (((t * 90 + k * 30) % 170) + 170) % 170;
      c.fillRect(d.x - 10 + (k % 3) * 8, yy, 3, 14);
    }
  }

  for (const p of map.platforms) {
    const at = platformAt(p, t);
    if (!visible(at.x, p.w)) continue;
    if (p.kind === "ground") {
      c.fillStyle = th.dirt;
      c.beginPath(); c.roundRect(at.x, at.y, p.w, p.h, [10, 10, 0, 0]); c.fill();
      c.fillStyle = th.dirtDark;
      for (let x = at.x + 20; x < at.x + p.w - 10; x += 46) { c.beginPath(); c.arc(x, at.y + 40 + ((x * 7) % 30), 5, 0, Math.PI * 2); c.fill(); }
      c.fillStyle = th.grass;
      c.beginPath(); c.roundRect(at.x - 3, at.y - 4, p.w + 6, 16, 8); c.fill();
    } else if (p.kind === "rock") {
      c.fillStyle = "#9aa3b5";
      c.beginPath(); c.roundRect(at.x, at.y, p.w, p.h, 12); c.fill();
      c.fillStyle = "#c4cbd8";
      c.beginPath(); c.roundRect(at.x + 7, at.y + 6, p.w - 22, 10, 5); c.fill();
    } else if (p.kind === "bridge") {
      c.strokeStyle = "#7a4a22"; c.lineWidth = 2;
      c.beginPath(); c.moveTo(at.x, at.y - 18); c.quadraticCurveTo(at.x + p.w / 2, at.y - 6, at.x + p.w, at.y - 18); c.stroke();
      for (let x = at.x; x < at.x + p.w; x += 18) { c.fillStyle = x % 36 ? "#c68a4a" : "#b07636"; c.fillRect(x, at.y, 16, p.h); }
    } else {
      const moving = p.kind === "moving";
      c.fillStyle = th.dirt;
      c.beginPath(); c.moveTo(at.x + 6, at.y + p.h); c.lineTo(at.x + p.w / 2, at.y + p.h + 26); c.lineTo(at.x + p.w - 6, at.y + p.h); c.fill();
      c.fillStyle = moving ? "#ffd25a" : th.grass;
      c.beginPath(); c.roundRect(at.x, at.y, p.w, p.h, 8); c.fill();
      if (moving) {
        c.fillStyle = "#13306b"; c.font = "bold 12px sans-serif"; c.textAlign = "center";
        c.fillText(p.move?.axis === "y" ? "↕" : "↔", at.x + p.w / 2, at.y + 12);
      }
    }
  }
  for (const d of map.decor) {
    if (d.kind === "waterfall" || !visible(d.x - 40, 80)) continue;
    const z = d.size;
    if (d.kind === "tree") {
      c.fillStyle = th.trunk; c.fillRect(d.x - 4 * z, d.y - 40 * z, 8 * z, 40 * z);
      c.fillStyle = th.tree;
      c.beginPath();
      if (map.island === 2) { c.moveTo(d.x, d.y - 95 * z); c.lineTo(d.x + 26 * z, d.y - 30 * z); c.lineTo(d.x - 26 * z, d.y - 30 * z); }
      else if (map.island === 4) { c.rect(d.x - 14 * z, d.y - 80 * z, 28 * z, 50 * z); c.moveTo(d.x - 18 * z, d.y - 80 * z); c.lineTo(d.x, d.y - 105 * z); c.lineTo(d.x + 18 * z, d.y - 80 * z); }
      else { c.arc(d.x, d.y - 55 * z, 24 * z, 0, Math.PI * 2); c.arc(d.x + 16 * z, d.y - 44 * z, 16 * z, 0, Math.PI * 2); }
      c.fill();
    } else if (d.kind === "bush") {
      c.fillStyle = th.tree;
      c.beginPath(); c.arc(d.x, d.y - 8, 14 * z, Math.PI, 0); c.arc(d.x + 16, d.y - 6, 10 * z, Math.PI, 0); c.fill();
      c.fillStyle = "#ffffff"; c.beginPath(); c.arc(d.x + 4, d.y - 14, 2.5, 0, Math.PI * 2); c.fill();
    } else {
      c.fillStyle = "#a9b0bf"; c.beginPath(); c.ellipse(d.x, d.y - 6, 16, 9, 0, Math.PI, 0); c.fill();
    }
  }
  for (const h of map.hazards) {
    const at = platformAt(h, t);
    if (!visible(at.x, h.w)) continue;
    if (h.kind === "spike") {
      c.fillStyle = th.hazard;
      for (let x = at.x; x < at.x + h.w - 4; x += 12) { c.beginPath(); c.moveTo(x, at.y + h.h); c.lineTo(x + 6, at.y); c.lineTo(x + 12, at.y + h.h); c.fill(); }
    } else {
      const cx = at.x + h.w / 2, cy = at.y + h.h / 2;
      c.save(); c.translate(cx, cy); c.rotate(t * 4);
      c.fillStyle = "#e5484d";
      c.beginPath();
      for (let k = 0; k < 16; k++) { const r = k % 2 ? h.w / 2 : h.w / 2 + 6; const a = (k / 16) * Math.PI * 2; c.lineTo(Math.cos(a) * r, Math.sin(a) * r); }
      c.fill(); c.restore();
      c.fillStyle = "#fff"; c.beginPath(); c.arc(cx - 5, cy - 3, 4, 0, Math.PI * 2); c.arc(cx + 5, cy - 3, 4, 0, Math.PI * 2); c.fill();
      c.fillStyle = "#13306b"; c.beginPath(); c.arc(cx - 5, cy - 2, 2, 0, Math.PI * 2); c.arc(cx + 5, cy - 2, 2, 0, Math.PI * 2); c.fill();
    }
  }
  for (const cp of map.checkpoints) {
    const on = w.checkpoint.x >= cp.x;
    c.fillStyle = "#e9eef7"; c.fillRect(cp.x, cp.y - 60, 4, 60);
    c.fillStyle = on ? "#35c26b" : "#8b95a8";
    c.beginPath(); c.moveTo(cp.x + 4, cp.y - 60); c.lineTo(cp.x + 28, cp.y - 52); c.lineTo(cp.x + 4, cp.y - 44); c.fill();
  }
  const f = map.flag;
  c.fillStyle = "#f4f6fb"; c.fillRect(f.x, f.y - 120, 6, 120);
  c.fillStyle = "#ffc928"; c.beginPath(); c.arc(f.x + 3, f.y - 122, 6, 0, Math.PI * 2); c.fill();
  c.fillStyle = th.flag;
  c.beginPath(); c.moveTo(f.x + 6, f.y - 116);
  for (let k = 0; k <= 10; k++) c.lineTo(f.x + 6 + k * 5, f.y - 116 + Math.sin(t * 5 + k * 0.6) * 3 + k * 1.6);
  c.lineTo(f.x + 56, f.y - 84); c.lineTo(f.x + 6, f.y - 84); c.fill();
  if (w.collected < map.target) { c.font = "20px sans-serif"; c.textAlign = "center"; c.fillText("🔒", f.x + 30, f.y - 130); }

  for (const it of map.items) {
    if (w.taken.has(it.id) || !visible(it.x - 30, 60)) continue;
    const y = it.y + Math.sin(t * 3 + it.id) * 4;
    c.fillStyle = "rgba(255,255,255,0.45)";
    c.beginPath(); c.arc(it.x, y, 20 + Math.sin(t * 4 + it.id) * 2, 0, Math.PI * 2); c.fill();
    if (it.emoji) { c.font = "26px sans-serif"; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText(it.emoji, it.x, y + 1); c.textBaseline = "alphabetic"; }
    else drawShape(c, it.shape, it.x, y, 11, SHAPE_FILL[it.shape]);
    if (w.warned.has(it.id)) { c.strokeStyle = "#e5484d"; c.lineWidth = 3; c.beginPath(); c.moveTo(it.x - 10, y - 10); c.lineTo(it.x + 10, y + 10); c.moveTo(it.x + 10, y - 10); c.lineTo(it.x - 10, y + 10); c.stroke(); }
  }

  // Karakter: berjalan (ayun), melompat (meregang), jatuh, mendarat (memipih), mengambil, menang.
  const moving = Math.abs(pl.vx) > 20 && pl.onGround;
  let sx = 1, sy = 1, rot = 0, bob = 0;
  if (moving) { bob = Math.abs(Math.sin(t * 14)) * 3; rot = Math.sin(t * 14) * 0.07; }
  if (!pl.onGround) { if (pl.vy < 0) { sx = 0.9; sy = 1.1; } else { sx = 1.04; sy = 0.97; rot = 0.12 * pl.facing; } }
  if (anim.squash > 0) { sx = 1.15; sy = 0.86; }
  if (anim.collect > 0) { sx *= 1.08; sy *= 1.08; }
  if (w.status === "won") { const k = t - anim.winAt; bob = Math.abs(Math.sin(k * 8)) * 18; rot = Math.sin(k * 8) * 0.15; }
  const blink = pl.inv > 0 && Math.floor(t * 12) % 2 === 0;
  if (!blink) {
    c.save();
    c.translate(pl.x + PLAYER_W / 2, pl.y + PLAYER_H + 2 - bob);
    c.rotate(rot);
    c.scale(sx * pl.facing, sy);
    if (anim.collect > 0) { c.fillStyle = "rgba(255,230,90,0.5)"; c.beginPath(); c.arc(0, -30, 36, 0, Math.PI * 2); c.fill(); }
    if (img?.complete && img.naturalWidth) c.drawImage(img, -30, -61, 60, 61);
    else { c.fillStyle = "#ffc928"; c.beginPath(); c.moveTo(0, -56); c.lineTo(26, 0); c.lineTo(-26, 0); c.fill(); }
    c.restore();
  }
  for (const p of parts) {
    c.globalAlpha = Math.max(0, Math.min(1, p.life * 2));
    if (p.text) { c.fillStyle = p.color; c.font = "bold 16px sans-serif"; c.textAlign = "center"; c.fillText(p.text, p.x, p.y); }
    else { c.fillStyle = p.color; c.beginPath(); c.arc(p.x, p.y, 4, 0, Math.PI * 2); c.fill(); }
  }
  c.globalAlpha = 1;
  if (anim.hurtFlash > 0) { c.setTransform(1, 0, 0, 1, 0, 0); c.fillStyle = `rgba(229,72,77,${anim.hurtFlash * 0.6})`; c.fillRect(0, 0, cw, ch); }
}

export type ExploreStats = { collected: number; target: number; livesLeft: number };

export function ExploreScene({ level, onWin, onExit }: { level: number; onWin: (s: ExploreStats) => void; onExit: () => void }) {
  const { progress, setMuted } = useProgress();
  const map: LevelMap = useMemo(() => buildMap(level), [level]);
  const def = getLevelDef(level);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const wrapRef = useRef<HTMLDivElement>(null);
  const worldRef = useRef<World>(createWorld(map));
  const inputRef = useRef<Input>({ left: false, right: false, jump: false });
  const partsRef = useRef<Particle[]>([]);
  const animRef = useRef<Anim>({ squash: 0, collect: 0, winAt: 0, hurtFlash: 0 });
  const imgRef = useRef<HTMLImageElement | null>(null);
  const doneRef = useRef(false);
  const [run, setRun] = useState(0);
  const [paused, setPaused] = useState(false);
  const [hud, setHud] = useState({ collected: 0, lives: START_LIVES, sorted: {} as Record<string, number> });
  const [toast, setToast] = useState<string | null>(null);
  const [phase, setPhase] = useState<"play" | "won" | "over">("play");
  const winRef = useRef(onWin);
  winRef.current = onWin;

  const restart = useCallback(() => {
    worldRef.current = createWorld(map);
    partsRef.current = [];
    doneRef.current = false;
    setHud({ collected: 0, lives: START_LIVES, sorted: {} });
    setPhase("play");
    setPaused(false);
    setRun((r) => r + 1);
  }, [map]);

  useEffect(() => {
    // Hanya untuk pengujian otomatis di mode pengembangan.
    if (import.meta.env.DEV) (window as unknown as { __pbdWorld?: typeof worldRef }).__pbdWorld = worldRef;
    const img = new Image();
    img.src = hero.url;
    imgRef.current = img;
  }, []);

  useEffect(() => {
    if (!toast) return;
    const id = window.setTimeout(() => setToast(null), 1800);
    return () => window.clearTimeout(id);
  }, [toast]);

  // Ukuran kanvas mengikuti wadah (maks. 2× piksel layar agar ringan).
  useEffect(() => {
    const wrap = wrapRef.current;
    const canvas = canvasRef.current;
    if (!wrap || !canvas) return;
    const fit = () => {
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      canvas.width = Math.round(wrap.clientWidth * dpr);
      canvas.height = Math.round(wrap.clientHeight * dpr);
      const ctx = canvas.getContext("2d");
      if (ctx) drawScene(ctx, worldRef.current, imgRef.current, canvas.width, canvas.height, partsRef.current, animRef.current);
    };
    fit();
    const ro = new ResizeObserver(fit);
    ro.observe(wrap);
    return () => ro.disconnect();
  }, []);

  // Kontrol keyboard hanya aktif selama scene eksplorasi tampil.
  useEffect(() => {
    const keys: Record<string, keyof Input> = { ArrowLeft: "left", a: "left", A: "left", ArrowRight: "right", d: "right", D: "right", " ": "jump", ArrowUp: "jump", w: "jump", W: "jump" };
    const onKey = (e: KeyboardEvent) => {
      const el = e.target as HTMLElement | null;
      if (el && (el.tagName === "INPUT" || el.tagName === "TEXTAREA")) return;
      if (e.type === "keydown" && (e.key === "Escape" || e.key === "p" || e.key === "P")) {
        setPaused((p) => !p);
        return;
      }
      const k = keys[e.key];
      if (!k) return;
      e.preventDefault();
      inputRef.current[k] = e.type === "keydown";
    };
    const onHide = () => {
      if (document.hidden) setPaused(true);
    };
    window.addEventListener("keydown", onKey);
    window.addEventListener("keyup", onKey);
    document.addEventListener("visibilitychange", onHide);
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("keyup", onKey);
      document.removeEventListener("visibilitychange", onHide);
    };
  }, []);

  // Game loop dengan delta time; berhenti saat jeda, kalah, atau selesai.
  useEffect(() => {
    if (paused || phase === "over") return;
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;
    let raf = 0;
    let last = performance.now();
    const frame = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      const w = worldRef.current;
      const anim = animRef.current;
      anim.squash = Math.max(0, anim.squash - dt);
      anim.collect = Math.max(0, anim.collect - dt);
      anim.hurtFlash = Math.max(0, anim.hurtFlash - dt * 2);
      const steps = dt > 1 / 45 ? 2 : 1;
      const events = [];
      for (let i = 0; i < steps; i++) events.push(...stepWorld(w, inputRef.current, dt / steps));
      if (w.status === "won") w.t += dt;
      const pl = w.player;
      for (const e of events) {
        if (e === "jump") play("jump");
        if (e === "land") anim.squash = 0.1;
        if (e === "collect") {
          play("collect");
          anim.collect = 0.3;
          for (let k = 0; k < 10; k++) partsRef.current.push({ x: pl.x + PLAYER_W / 2, y: pl.y + 10, vx: Math.cos(k) * 120, vy: Math.sin(k) * 120 - 60, life: 0.6, color: ["#ffc928", "#ffffff", "#ff8a1f"][k % 3]! });
          partsRef.current.push({ x: pl.x + PLAYER_W / 2, y: pl.y - 24, vx: 0, vy: -50, life: 0.9, color: "#13306b", text: "+1" });
          setHud({ collected: w.collected, lives: w.lives, sorted: { ...w.sorted } });
        }
        if (e === "decoy") {
          play("decoy");
          setToast(def.target ? `Itu bukan ${def.target}!` : "Bukan itu!");
        }
        if (e === "hurt") {
          play("hurt");
          anim.hurtFlash = 1;
          setHud({ collected: w.collected, lives: w.lives, sorted: { ...w.sorted } });
          if (w.lives > 0) setToast("Aduh! Coba lagi dari titik aman.");
        }
        if (e === "gameover") setPhase("over");
        if (e === "checkpoint") setToast("Titik aman tersimpan!");
        if (e === "need") setToast(`Kumpulkan ${map.target - w.collected} lagi untuk membuka bendera!`);
        if (e === "win") {
          play("win");
          anim.winAt = w.t;
          setPhase("won");
          for (let k = 0; k < 30; k++) partsRef.current.push({ x: pl.x + 17, y: pl.y, vx: (Math.random() - 0.5) * 300, vy: -Math.random() * 300, life: 1.4, color: ["#ffc928", "#2f80ff", "#ff5d73", "#35c26b"][k % 4]! });
        }
      }
      partsRef.current = partsRef.current.filter((p) => {
        p.life -= dt;
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        if (!p.text) p.vy += 400 * dt;
        return p.life > 0;
      });
      drawScene(ctx, w, imgRef.current, canvas.width, canvas.height, partsRef.current, anim);
      if (w.status === "won" && w.t - anim.winAt > 1.6) {
        if (!doneRef.current) {
          doneRef.current = true;
          winRef.current({ collected: w.collected, target: map.target, livesLeft: w.lives });
        }
        return;
      }
      raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(raf);
  }, [paused, phase === "over", run, map, def.target]);

  const hold = (k: keyof Input, on: boolean) => (e: RPointerEvent<HTMLButtonElement>) => {
    e.preventDefault();
    if (on) e.currentTarget.setPointerCapture?.(e.pointerId);
    inputRef.current[k] = on;
  };
  const control = (k: keyof Input, label: string, Icon: typeof ArrowLeft, cls = "") => (
    <button
      type="button"
      className={`pad-button ${cls}`}
      aria-label={label}
      onPointerDown={hold(k, true)}
      onPointerUp={hold(k, false)}
      onPointerCancel={hold(k, false)}
      onLostPointerCapture={() => (inputRef.current[k] = false)}
      onContextMenu={(e) => e.preventDefault()}
    >
      <Icon />
    </button>
  );
  const sortKinds = map.island === 1 ? (["persegi", "persegi panjang"] as ShapeKind[]) : SHAPE_KINDS;

  return (
    <div className="explore-scene scene-enter">
      <div className="explore-hud">
        <div className="hud-lives" aria-label={`Nyawa ${hud.lives} dari ${START_LIVES}`}>
          {Array.from({ length: START_LIVES }, (_, i) => (
            <Heart key={i} className={i < hud.lives ? "on" : ""} fill="currentColor" />
          ))}
        </div>
        <div className="hud-mission" role="status" aria-live="polite">
          <strong>{missionText(def).toUpperCase()}</strong>
          <b data-testid="collect-count">
            {hud.collected}/{map.target}
          </b>
        </div>
        <div className="hud-actions">
          <Button size="icon" variant="secondary" aria-label={progress.muted ? "Nyalakan suara" : "Matikan suara"} onClick={() => setMuted(!progress.muted)}>
            {progress.muted ? <VolumeX /> : <Volume2 />}
          </Button>
          <Button size="icon" variant="secondary" aria-label="Jeda" onClick={() => setPaused(true)} disabled={phase !== "play"}>
            <Pause />
          </Button>
        </div>
      </div>
      {def.kind === "sort" && (
        <div className="hud-sort" aria-label="Kelompok bentuk">
          {sortKinds.map((k) => (
            <span key={k}>
              <ShapeIcon shape={k} size={20} color={SHAPE_FILL[k]} />
              {hud.sorted[k] ?? 0}
            </span>
          ))}
        </div>
      )}
      <div className="explore-canvas-wrap" ref={wrapRef}>
        <canvas ref={canvasRef} className="explore-canvas" aria-label={`Area permainan Level ${level}. ${missionText(def)}`} role="img" />
        {toast && <p className="explore-toast">{toast}</p>}
        {phase === "won" && <p className="explore-banner">BERHASIL MENJELAJAH!</p>}
        {(paused || phase === "over") && (
          <div className="explore-overlay" role="dialog" aria-label={phase === "over" ? "Nyawa habis" : "Permainan dijeda"}>
            <h2>{phase === "over" ? "Nyawa habis!" : "Jeda"}</h2>
            <p>{phase === "over" ? "Jangan menyerah, ayo coba lagi!" : "Istirahat sebentar, petualang."}</p>
            {phase !== "over" && (
              <Button className="start-button" onClick={() => setPaused(false)}>
                <Play />
                LANJUTKAN
              </Button>
            )}
            <Button variant="secondary" onClick={restart}>
              <RotateCcw />
              ULANGI
            </Button>
            <Button variant="secondary" onClick={onExit}>
              <MapIcon />
              KEMBALI KE PETA
            </Button>
          </div>
        )}
      </div>
      <div className="explore-pad">
        <div className="pad-move">
          {control("left", "Jalan ke kiri", ArrowLeft)}
          {control("right", "Jalan ke kanan", ArrowRight)}
        </div>
        <p className="pad-hint">Panah / A D untuk berjalan, Spasi untuk melompat</p>
        {control("jump", "Lompat", ArrowUp, "pad-jump")}
      </div>
    </div>
  );
}
