import type { ShapeKind } from "@/lib/game/quiz";

/** Gambar bangun datar sederhana untuk soal, koleksi, dan HUD. */
export function ShapeIcon({ shape, color = "#ffc928", size = 64, rotate = 0, label }: { shape: ShapeKind; color?: string; size?: number; rotate?: number; label?: string }) {
  const common = { fill: color, stroke: "#13306b", strokeWidth: 4, strokeLinejoin: "round" as const };
  return (
    <svg width={size} height={size} viewBox="0 0 100 100" role={label ? "img" : undefined} aria-label={label} aria-hidden={label ? undefined : true} className="shape-icon">
      <g transform={`rotate(${rotate} 50 50)`}>
        {shape === "persegi" && <rect x="18" y="18" width="64" height="64" rx="6" {...common} />}
        {shape === "persegi panjang" && <rect x="8" y="28" width="84" height="44" rx="6" {...common} />}
        {shape === "segitiga" && <polygon points="50,12 90,84 10,84" {...common} />}
        {shape === "lingkaran" && <circle cx="50" cy="50" r="36" {...common} />}
      </g>
    </svg>
  );
}
