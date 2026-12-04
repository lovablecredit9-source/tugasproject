import type { CSSProperties } from "react";
import { Link, useNavigate } from "@tanstack/react-router";
import { ArrowLeft, LockKeyhole, Star, Gem, ChevronRight, Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import { islands, isLevelUnlocked, TOTAL_LEVELS } from "@/lib/game/data";
import { useProgress } from "@/lib/game/progress";
import { ProgressBar, useGame } from "./GameShell";
import portrait from "@/assets/backgrounds/map-portrait.png.asset.json";
import landscape from "@/assets/backgrounds/map-landscape.png.asset.json";
import hero from "@/assets/characters/hero-triangle.webp.asset.json";
import { islandLayouts, mapCanvas, mapPaths } from "./mapLayout";

export function MapScreen() {
  const { notice } = useGame();
  const { progress } = useProgress();
  const navigate = useNavigate();
  const openLevel = (level: number) =>
    isLevelUnlocked(progress, level)
      ? void navigate({ to: "/main/$level", params: { level: String(level) } })
      : notice("Level terkunci", `Selesaikan Level ${level - 1} untuk membuka Level ${level}.`);
  const done = progress.completed.length;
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
                const open = isLevelUnlocked(progress, level);
                const finished = progress.completed.includes(level);
                const here = level === progress.currentLevel && open;
                return [
                  here ? (
                    <img key={`hero-${level}`} src={hero.url} alt="" aria-hidden="true" className="map-hero" style={{ left: `${x}%`, top: `${y}%` }} />
                  ) : null,
                  <Button
                    key={level}
                    className={`level-badge ${finished ? "unlocked done" : open ? "unlocked" : "locked"}`}
                    style={{ left: `${x}%`, top: `${y}%` }}
                    aria-label={`Level ${level}${finished ? " — selesai" : open ? " — mulai" : " terkunci"}`}
                    onClick={() => openLevel(level)}
                  >
                    {finished ? <Check /> : open ? <Star fill="currentColor" /> : <LockKeyhole />}
                    <span>{level}</span>
                  </Button>,
                ];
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
            `Setiap level yang selesai menambah satu kartu bentuk. Koleksimu: ${done} dari ${TOTAL_LEVELS}.`,
          )
        }
      >
        <Gem />
        <span>
          <strong>KOLEKSI BENTUK</strong>
          <ProgressBar value={done} total={TOTAL_LEVELS} label="Koleksi bentuk" />
        </span>
        <b>
          {done}/{TOTAL_LEVELS}
        </b>
        <ChevronRight />
      </Button>
    </section>
  );
}
