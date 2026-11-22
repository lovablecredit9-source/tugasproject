import type { CSSProperties } from "react";
import { Link } from "@tanstack/react-router";
import { ArrowLeft, LockKeyhole, Star, Gem, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { islands, isLevelUnlocked } from "@/lib/game/data";
import { ProgressBar, useGame } from "./GameShell";
import portrait from "@/assets/backgrounds/map-portrait.png.asset.json";
import landscape from "@/assets/backgrounds/map-landscape.png.asset.json";
import { islandLayouts, mapCanvas, mapPaths } from "./mapLayout";

export function MapScreen() {
  const { notice } = useGame();
  const openLevel = (level: number) =>
    notice(
      isLevelUnlocked(level) ? "Level 1 — Mengenal Bentuk" : "Level terkunci",
      isLevelUnlocked(level)
        ? "Siap mengenal persegi, persegi panjang, segitiga, dan lingkaran? Tahap ini menyiapkan petualangan; latihan lengkap akan hadir berikutnya. Kamu bisa belajar dulu di menu Materi."
        : `Selesaikan level sebelumnya untuk membuka Level ${level}.`,
    );
  return (
    <section className="map-screen uploaded-map">
      <picture className="map-scenery" aria-hidden="true">
        <source media="(min-width: 900px)" srcSet={landscape.url} />
        <img src={portrait.url} alt="" fetchPriority="high" draggable={false} />
      </picture>
      <div className="map-heading">
        <Button asChild variant="secondary" size="icon" aria-label="Kembali ke Beranda">
          <Link to="/">
            <ArrowLeft />
          </Link>
        </Button>
        <div>
          <h1>PETA PETUALANGAN</h1>
          <p>Jelajahi Dunia, Temukan Bentuknya!</p>
        </div>
      </div>
      <div
        className="island-world"
        style={
          {
            "--canvas-m": mapCanvas.mobile,
            "--canvas-d": mapCanvas.desktop,
          } as CSSProperties
        }
      >
        {islands.map((island, i) => {
          const layout = islandLayouts[i];
          if (!layout) return null;
          const { mobile: m, desktop: d } = layout;
          return (
            <section
              key={island.name}
              className="island"
              aria-label={`Wilayah ${i + 1}: ${island.name} — ${island.theme}`}
              style={
                {
                  "--mx": `${m.x}%`,
                  "--my": `${(m.y / mapCanvas.mobile) * 100}%`,
                  "--mw": `${m.w}%`,
                  "--dx": `${d.x}%`,
                  "--dy": `${(d.y / mapCanvas.desktop) * 100}%`,
                  "--dw": `${d.w}%`,
                  "--ratio": layout.ratio,
                  "--delay": `${i * -1.3}s`,
                } as CSSProperties
              }
            >
              <img
                src={island.image}
                alt={`${i + 1}. ${island.name} — ${island.theme}`}
                loading={i < 2 ? "eager" : "lazy"}
                draggable={false}
              />
              <h2 className="island-name">
                {i + 1}. {island.name}
              </h2>
              {layout.spots.map(([x, y], j) => {
                const level = island.first + j;
                const open = isLevelUnlocked(level);
                return (
                  <Button
                    key={level}
                    className={`level-badge ${open ? "unlocked" : "locked"}`}
                    style={{ left: `${x}%`, top: `${y}%` }}
                    aria-label={`Level ${level}${open ? " — mulai" : " terkunci"}`}
                    onClick={() => openLevel(level)}
                  >
                    {open ? <Star fill="currentColor" /> : <LockKeyhole />}
                    <span>{level}</span>
                  </Button>
                );
              })}
            </section>
          );
        })}
        <svg
          className="map-path path-mobile"
          viewBox={`0 0 100 ${mapCanvas.mobile}`}
          preserveAspectRatio="none"
          aria-hidden="true"
        >
          <path d={mapPaths.mobile} />
        </svg>
        <svg
          className="map-path path-desktop"
          viewBox={`0 0 100 ${mapCanvas.desktop}`}
          preserveAspectRatio="none"
          aria-hidden="true"
        >
          <path d={mapPaths.desktop} />
        </svg>
      </div>
      <Button
        className="collection-card"
        variant="secondary"
        onClick={() =>
          notice(
            "Koleksi Bentuk",
            "Kemajuan contoh: 8 dari 24 bentuk. Kenali bentuk sehari-hari di menu Materi.",
          )
        }
      >
        <Gem />
        <span>
          <strong>KOLEKSI BENTUK</strong>
          <ProgressBar value={8} total={24} label="Koleksi bentuk" />
        </span>
        <b>8/24</b>
        <ChevronRight />
      </Button>
    </section>
  );
}
