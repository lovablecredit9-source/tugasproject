/** Efek suara ringan dari WebAudio (tanpa file audio). Hanya dibuat setelah sentuhan pemain. */
export type Sfx = "button" | "jump" | "collect" | "right" | "wrong" | "win" | "hurt" | "decoy";
let ctx: AudioContext | null = null;
let muted = false;
export const setMuted = (m: boolean) => {
  muted = m;
};
const notes: Record<Sfx, [number, number, OscillatorType][]> = {
  button: [[660, 0.06, "triangle"]],
  jump: [[420, 0.05, "square"], [640, 0.07, "square"]],
  collect: [[880, 0.06, "triangle"], [1320, 0.09, "triangle"]],
  right: [[660, 0.08, "triangle"], [880, 0.08, "triangle"], [1100, 0.12, "triangle"]],
  wrong: [[260, 0.12, "sawtooth"], [200, 0.16, "sawtooth"]],
  win: [[523, 0.1, "triangle"], [659, 0.1, "triangle"], [784, 0.1, "triangle"], [1046, 0.22, "triangle"]],
  hurt: [[300, 0.08, "square"], [180, 0.14, "square"]],
  decoy: [[330, 0.08, "sine"]],
};
export function play(name: Sfx) {
  if (muted || typeof window === "undefined") return;
  try {
    ctx ??= new AudioContext();
    let t = ctx.currentTime;
    for (const [f, d, type] of notes[name]) {
      const o = ctx.createOscillator();
      const g = ctx.createGain();
      o.type = type;
      o.frequency.value = f;
      g.gain.setValueAtTime(0.08, t);
      g.gain.exponentialRampToValueAtTime(0.001, t + d);
      o.connect(g).connect(ctx.destination);
      o.start(t);
      o.stop(t + d + 0.02);
      t += d * 0.9;
    }
  } catch {
    /* audio tidak tersedia */
  }
}
