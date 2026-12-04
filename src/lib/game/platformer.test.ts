import { describe, expect, it } from "vitest";
import { buildMap, getLevelDef, MAX_GAP, type LevelMap } from "./levels";
import { createWorld, stepWorld, START_LIVES, type Input } from "./platformer";

const run = (w: ReturnType<typeof createWorld>, input: Input, seconds: number) => {
  const ev: string[] = [];
  for (let i = 0; i < seconds * 60; i++) ev.push(...stepWorld(w, input, 1 / 60));
  return ev;
};
const idle = { left: false, right: false, jump: false };
const flat = (): LevelMap => ({
  level: 1, island: 0, length: 1200,
  platforms: [{ x: 0, y: 270, w: 500, h: 300, kind: "ground" }, { x: 700, y: 270, w: 500, h: 300, kind: "ground" }],
  hazards: [], decor: [], checkpoints: [],
  items: [{ id: 0, x: 200, y: 250, shape: "persegi", good: true }],
  spawn: { x: 60, y: 270 }, flag: { x: 1100, y: 270 }, target: 1,
});

describe("Mesin platformer", () => {
  it("karakter berdiri di tanah dan berjalan ke kanan", () => {
    const w = createWorld(flat());
    run(w, idle, 0.5);
    expect(w.player.onGround).toBe(true);
    const x0 = w.player.x;
    run(w, { ...idle, right: true }, 0.5);
    expect(w.player.x).toBeGreaterThan(x0 + 60);
  });
  it("karakter bisa melompat lalu mendarat kembali", () => {
    const w = createWorld(flat());
    run(w, idle, 0.2);
    const ev = run(w, { ...idle, jump: true }, 0.2);
    expect(ev).toContain("jump");
    expect(w.player.onGround).toBe(false);
    run(w, idle, 1);
    expect(w.player.onGround).toBe(true);
  });
  it("menyentuh bentuk menambah koleksi", () => {
    const w = createWorld(flat());
    const ev = run(w, { ...idle, right: true }, 1);
    expect(ev).toContain("collect");
    expect(w.collected).toBe(1);
  });
  it("jatuh ke lubang mengurangi nyawa dan muncul lagi di titik aman", () => {
    const m = flat();
    m.platforms = [{ x: 0, y: 270, w: 100, h: 300, kind: "ground" }];
    const w = createWorld(m);
    const ev = run(w, { ...idle, right: true }, 2);
    expect(ev).toContain("hurt");
    expect(w.lives).toBeLessThan(START_LIVES);
  });
  it("bendera hanya selesai jika target koleksi tercapai", () => {
    const m = flat();
    m.platforms = [{ x: 0, y: 270, w: 1200, h: 300, kind: "ground" }];
    m.items = [{ id: 0, x: 600, y: 120, shape: "segitiga", good: true }];
    const w = createWorld(m);
    const ev = run(w, { ...idle, right: true }, 6);
    expect(ev).toContain("need");
    expect(w.status).toBe("play");
    w.collected = 1;
    run(w, { ...idle, left: true }, 0.3);
    run(w, { ...idle, right: true }, 1);
    expect(w.status).toBe("won");
  });
});

describe("Peta 30 level", () => {
  it("setiap level punya cukup bentuk target, celah yang bisa dilompati, dan peta berbeda", () => {
    const sig = new Set<string>();
    for (let n = 1; n <= 30; n++) {
      const m = buildMap(n);
      expect(m.items.filter((i) => i.good).length).toBe(getLevelDef(n).count);
      const grounds = m.platforms.filter((p) => p.kind === "ground").sort((a, b) => a.x - b.x);
      for (let k = 1; k < grounds.length; k++) {
        const gap = grounds[k]!.x - (grounds[k - 1]!.x + grounds[k - 1]!.w);
        const bridged = m.platforms.some((p) => (p.kind === "bridge" || p.kind === "moving") && p.x >= grounds[k - 1]!.x + grounds[k - 1]!.w - 1 && p.x < grounds[k]!.x);
        if (!bridged) expect(gap).toBeLessThanOrEqual(MAX_GAP);
      }
      sig.add(`${m.length}-${m.platforms.length}-${m.hazards.length}`);
    }
    expect(sig.size).toBe(30);
  });
});
