import { Link } from "@tanstack/react-router";
import { Play, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import portrait from "@/assets/backgrounds/home-portrait.webp.asset.json";
import landscape from "@/assets/backgrounds/home-landscape.webp.asset.json";
import { MissionCard } from "./GameShell";

export function HomeScreen() {
  return (
    <section className="home-screen uploaded-home">
      <div className="home-world">
        <picture>
          <source media="(min-width: 900px)" srcSet={landscape.url} />
          <img src={portrait.url} alt="Karakter segitiga kuning dan tiga teman bangun datar, papan Kenali Bangun Datar, kastil dan air terjun" fetchPriority="high" draggable={false} />
        </picture>
      </div>
      <div className="mission-position">
        <MissionCard />
      </div>
      <div className="home-title">
        <h1>PETUALANGAN<br />BANGUN DATAR</h1>
        <p>Jelajahi Dunia, Temukan Bentuknya!</p>
        <Button asChild className="start-button">
          <Link to="/peta">
            <Play fill="currentColor" />
            MULAI PETUALANGAN
            <ChevronRight />
          </Link>
        </Button>
      </div>
    </section>
  );
}
