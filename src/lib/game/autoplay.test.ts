import { describe, expect, it } from "vitest";
import { buildMap } from "./levels";
import { createWorld, stepWorld, PLAYER_H, PLAYER_W, type Input, type World } from "./platformer";

const clone = (w: World): World => ({ ...w, player: { ...w.player }, taken: new Set(w.taken), warned: new Set(w.warned), sorted: { ...w.sorted }, checkpoint: { ...w.checkpoint } });
const ACTIONS: Input[] = [
  { left: false, right: true, jump: false },
  { left: false, right: true, jump: true },
  { left: false, right: false, jump: false },
  { left: false, right: false, jump: true },
  { left: true, right: false, jump: false },
  { left: true, right: false, jump: true },
];
const DT = 1 / 60;

function goal(w: World) {
  const next = w.map.items.filter((i) => i.good && !w.taken.has(i.id)).sort((a, b) => Math.abs(a.x - w.player.x) - Math.abs(b.x - w.player.x))[0];
  return next ? { x: next.x, y: next.y } : { x: w.map.flag.x, y: w.map.flag.y - 40 };
}
function evaluate(w: World, a: Input, hold: number) {
  const sim = clone(w);
  const g = goal(sim);
  const before = sim.collected;
  let best = Infinity;
  for (let i = 0; i < 80; i++) {
    const ev = stepWorld(sim, i < hold ? a : { left: false, right: false, jump: false }, DT);
    if (ev.includes("hurt")) return -1e9;
    if (sim.status === "won") return 1e9;
    if (sim.collected > before) return 1e6 - i;
    const d = Math.hypot(sim.player.x + PLAYER_W / 2 - g.x, sim.player.y + PLAYER_H / 2 - g.y);
    best = Math.min(best, d);
  }
  // Harus berakhir di pijakan aman.
  return sim.player.onGround ? -best : -best - 400;
}

/** Bot sederhana: membuktikan setiap level dapat diselesaikan dengan fisika yang sama dengan pemain. */
function autoplay(level: number) {
  const w = createWorld(buildMap(level));
  for (let tick = 0; tick < 60 * 240 && w.status === "play"; ) {
    let bestA = ACTIONS[0]!, bestHold = 20, bestScore = -Infinity;
    for (const a of ACTIONS) for (const hold of [8, 20, 40]) {
      const s = evaluate(w, a, hold);
      if (s > bestScore) { bestScore = s; bestA = a; bestHold = hold; }
    }
    for (let i = 0; i < 6; i++, tick++) stepWorld(w, i < bestHold ? bestA : { left: false, right: false, jump: false }, DT);
  }
  return w;
}

describe("Setiap level dapat diselesaikan", () => {
  for (let n = 1; n <= 30; n++)
    it(`Level ${n}: bot mengumpulkan semua target dan mencapai bendera`, () => {
      const w = autoplay(n);
      expect({ status: w.status, collected: w.collected, lives: w.lives }).toMatchObject({ status: "won", collected: w.map.target });
    });
});
