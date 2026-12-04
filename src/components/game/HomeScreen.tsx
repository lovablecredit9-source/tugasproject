import { Link } from "@tanstack/react-router";
import { Play, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import portrait from "@/assets/backgrounds/home-portrait.webp.asset.json";
import landscape from "@/assets/backgrounds/home-landscape.webp.asset.json";
import titleLogo from "@/assets/logo/petualangan-bangun-datar-logo.webp.asset.json";
import { MissionCard } from "./GameShell";
import { nextPlayableLevel } from "@/lib/game/data";
import { useProgress } from "@/lib/game/progress";

export function HomeScreen() {
  const { progress } = useProgress();
  const target = String(nextPlayableLevel(progress));
  return (
    <section className="home-screen uploaded-home">
      <div className="home-world">
        <picture>
          <source media="(min-width: 900px) and (orientation: landscape)" srcSet={landscape.url} />
          <img src={portrait.url} alt="Karakter segitiga kuning dan tiga teman bangun datar, papan Kenali Bangun Datar, kastil dan air terjun" fetchPriority="high" draggable={false} />
        </picture>
        <Link to="/materi" className="board-hotspot" aria-label="Kenali Bangun Datar: buka Materi" title="Kenali Bangun Datar" />
      </div>
      <div className="mission-position">
        <MissionCard />
      </div>
      <div className="home-title">
        <h1 className="home-logo-title">
          <img src={titleLogo.url} alt="PETUALANGAN BANGUN DATAR" className="home-title-logo" width={1200} height={586} fetchPriority="high" draggable={false} />
        </h1>
        <p>Jelajahi Dunia, Temukan Bentuknya!</p>
        <Button asChild className="start-button">
          <Link to="/main/$level" params={{ level: target }}>
            <Play fill="currentColor" />
            MULAI PETUALANGAN
            <ChevronRight />
          </Link>
        </Button>
      </div>
    </section>
  );
}
