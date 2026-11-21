import { Link } from "@tanstack/react-router";
import { ArrowLeft, LockKeyhole, Star, Gem, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { islands, isLevelUnlocked } from "@/lib/game/data";
import { MissionCard, ProgressBar, useGame } from "./GameShell";
export function MapScreen() {
  const { notice } = useGame();
  return (
    <section className="map-screen">
      <div className="map-heading">
        <Button asChild variant="secondary" size="icon" aria-label="Kembali ke Beranda">
          <Link to="/">
            <ArrowLeft />
          </Link>
        </Button>
        <div>
          <p className="adventure-eyebrow">DUNIAMU MENUNGGU</p>
          <h1>PETA PETUALANGAN</h1>
          <p>Jelajahi Dunia, Temukan Bentuknya!</p>
        </div>
      </div>
      <div className="map-mission">
        <MissionCard />
      </div>
      <div className="island-world">
        <svg
          className="map-path"
          viewBox="0 0 800 1200"
          preserveAspectRatio="none"
          aria-hidden="true"
        >
          <path d="M180 160 C650 150 650 300 620 400 S100 480 170 650 S740 730 630 880 S360 930 400 1130" />
        </svg>
        {islands.map((island, i) => (
          <section key={island.name} className={`island island-${i + 1}`} aria-label={island.name}>
            <img
              src={island.image}
              alt={`${i + 1}. ${island.name} — ${island.theme}`}
              loading={i === 0 ? "eager" : "lazy"}
            />
            <div className="island-levels">
              {Array.from({ length: i === 0 ? 3 : 6 }, (_, j) => {
                const level = island.first + j;
                return (
                  <Button
                    className={`level-badge ${isLevelUnlocked(level) ? "unlocked" : "locked"}`}
                    key={level}
                    aria-label={`Level ${level}${isLevelUnlocked(level) ? " — mulai" : " terkunci"}`}
                    onClick={() =>
                      notice(
                        isLevelUnlocked(level) ? "Level 1 — Mengenal Bentuk" : "Level terkunci",
                        isLevelUnlocked(level)
                          ? "Siap mengenal persegi, persegi panjang, segitiga, dan lingkaran? Tahap ini menyiapkan petualangan; latihan lengkap akan hadir berikutnya. Kamu bisa belajar dulu di menu Materi."
                          : `Selesaikan level sebelumnya untuk membuka Level ${level}.`,
                      )
                    }
                  >
                    {isLevelUnlocked(level) ? <Star /> : <LockKeyhole />}
                    {level}
                  </Button>
                );
              })}
            </div>
          </section>
        ))}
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
