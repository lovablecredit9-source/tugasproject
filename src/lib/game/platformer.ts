/** Mesin platformer sederhana: gravitasi, tabrakan AABB, platform bergerak, nyawa, koleksi, bendera. */
import { WORLD_H, type Hazard, type LevelMap, type Platform } from "./levels";

export const PHYS = { gravity: 1800, jump: 720, speed: 235, coyote: 0.1, buffer: 0.14, maxFall: 900 };
export const PLAYER_W = 34;
export const PLAYER_H = 42;
export const START_LIVES = 3;

export type Input = { left: boolean; right: boolean; jump: boolean };
export type GameEvent = "jump" | "land" | "collect" | "decoy" | "hurt" | "checkpoint" | "need" | "win" | "gameover";
export type Player = { x: number; y: number; vx: number; vy: number; onGround: boolean; facing: 1 | -1; coyote: number; buffer: number; inv: number; jumpHeld: boolean; ride: number };
export type World = {
  map: LevelMap;
  t: number;
  player: Player;
  lives: number;
  collected: number;
  taken: Set<number>;
  warned: Set<number>;
  sorted: Record<string, number>;
  checkpoint: { x: number; y: number };
  status: "play" | "won" | "over";
  needCooldown: number;
};

export function createWorld(map: LevelMap): World {
  return {
    map,
    t: 0,
    player: spawnPlayer(map.spawn),
    lives: START_LIVES,
    collected: 0,
    taken: new Set(),
    warned: new Set(),
    sorted: {},
    checkpoint: map.spawn,
    status: "play",
    needCooldown: 0,
  };
}
const spawnPlayer = (at: { x: number; y: number }): Player => ({ x: at.x, y: at.y - PLAYER_H, vx: 0, vy: 0, onGround: true, facing: 1, coyote: 0, buffer: 0, inv: 0, jumpHeld: false, ride: -1 });

export function platformAt(p: Platform | Hazard, t: number) {
  if (!p.move) return { x: p.x, y: p.y };
  const o = Math.sin(t * p.move.speed + p.move.phase) * p.move.range;
  return p.move.axis === "x" ? { x: p.x + o, y: p.y } : { x: p.x, y: p.y + o };
}
const solid = (p: Platform) => p.kind === "ground" || p.kind === "rock";
const overlap = (ax: number, ay: number, aw: number, ah: number, bx: number, by: number, bw: number, bh: number) => ax < bx + bw && ax + aw > bx && ay < by + bh && ay + ah > by;

function hurt(w: World, events: GameEvent[]) {
  w.lives -= 1;
  events.push("hurt");
  if (w.lives <= 0) {
    w.status = "over";
    events.push("gameover");
    return;
  }
  w.player = { ...spawnPlayer(w.checkpoint), inv: 1.5 };
}

export function stepWorld(w: World, input: Input, rawDt: number): GameEvent[] {
  const events: GameEvent[] = [];
  if (w.status !== "play") return events;
  const dt = Math.min(rawDt, 1 / 30);
  const pl = w.player;
  const t0 = w.t;
  w.t += dt;
  pl.inv = Math.max(0, pl.inv - dt);
  w.needCooldown = Math.max(0, w.needCooldown - dt);

  // Ikut terbawa platform bergerak yang sedang dinaiki.
  const ridden = pl.ride >= 0 ? w.map.platforms[pl.ride] : undefined;
  if (ridden?.move) {
    const a = platformAt(ridden, t0);
    const b = platformAt(ridden, w.t);
    pl.x += b.x - a.x;
    pl.y += b.y - a.y;
  }

  const dir = (input.right ? 1 : 0) - (input.left ? 1 : 0);
  if (dir !== 0) pl.facing = dir > 0 ? 1 : -1;
  pl.vx += (dir * PHYS.speed - pl.vx) * Math.min(1, dt * 14);

  const pressed = input.jump && !pl.jumpHeld;
  pl.jumpHeld = input.jump;
  pl.buffer = pressed ? PHYS.buffer : Math.max(0, pl.buffer - dt);
  pl.coyote = pl.onGround ? PHYS.coyote : Math.max(0, pl.coyote - dt);
  if (pl.buffer > 0 && pl.coyote > 0) {
    pl.vy = -PHYS.jump;
    pl.buffer = 0;
    pl.coyote = 0;
    pl.onGround = false;
    events.push("jump");
  }
  if (!input.jump && pl.vy < -320) pl.vy = -320;
  pl.vy = Math.min(PHYS.maxFall, pl.vy + PHYS.gravity * dt);

  // Gerak horizontal + tabrakan sisi dengan tanah dan batu.
  pl.x += pl.vx * dt;
  for (const p of w.map.platforms) {
    if (!solid(p) || !overlap(pl.x, pl.y, PLAYER_W, PLAYER_H, p.x, p.y, p.w, p.h)) continue;
    if (pl.vx > 0 || pl.x + PLAYER_W / 2 < p.x + p.w / 2) pl.x = p.x - PLAYER_W;
    else pl.x = p.x + p.w;
    pl.vx = 0;
  }
  pl.x = Math.max(0, Math.min(w.map.length - PLAYER_W, pl.x));

  // Gerak vertikal: mendarat dari atas (semua platform), terbentur dari bawah (padat).
  const prevBottom = pl.y + PLAYER_H;
  const prevTop = pl.y;
  pl.y += pl.vy * dt;
  const wasGround = pl.onGround;
  pl.onGround = false;
  pl.ride = -1;
  w.map.platforms.forEach((p, i) => {
    const at = platformAt(p, w.t);
    if (pl.x + PLAYER_W <= at.x + 2 || pl.x >= at.x + p.w - 2) return;
    const tol = p.move?.axis === "y" ? 10 : 2;
    if (pl.vy >= 0 && prevBottom <= at.y + tol && pl.y + PLAYER_H >= at.y) {
      pl.y = at.y - PLAYER_H;
      pl.vy = 0;
      pl.onGround = true;
      if (p.move) pl.ride = i;
    } else if (solid(p) && pl.vy < 0 && prevTop >= at.y + p.h && pl.y < at.y + p.h) {
      pl.y = at.y + p.h;
      pl.vy = 0;
    }
  });
  if (pl.onGround && !wasGround) events.push("land");

  if (pl.y > WORLD_H + 60) {
    hurt(w, events);
    return events;
  }
  if (pl.inv <= 0) {
    for (const h of w.map.hazards) {
      const at = platformAt(h, w.t);
      if (overlap(pl.x + 5, pl.y + 6, PLAYER_W - 10, PLAYER_H - 8, at.x + 3, at.y + 3, h.w - 6, h.h - 3)) {
        hurt(w, events);
        return events;
      }
    }
  }

  for (const it of w.map.items) {
    if (w.taken.has(it.id) || !overlap(pl.x, pl.y, PLAYER_W, PLAYER_H, it.x - 20, it.y - 20, 40, 40)) continue;
    if (it.good) {
      w.taken.add(it.id);
      w.collected += 1;
      w.sorted[it.shape] = (w.sorted[it.shape] ?? 0) + 1;
      events.push("collect");
    } else if (!w.warned.has(it.id)) {
      w.warned.add(it.id);
      events.push("decoy");
    }
  }
  for (const c of w.map.checkpoints) {
    if (pl.x > c.x && w.checkpoint.x < c.x) {
      w.checkpoint = c;
      events.push("checkpoint");
    }
  }
  const f = w.map.flag;
  if (overlap(pl.x, pl.y, PLAYER_W, PLAYER_H, f.x - 10, f.y - 110, 30, 110)) {
    if (w.collected >= w.map.target) {
      w.status = "won";
      events.push("win");
    } else if (w.needCooldown <= 0) {
      w.needCooldown = 2;
      events.push("need");
    }
  }
  return events;
}
