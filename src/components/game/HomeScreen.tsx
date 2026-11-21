import { Link } from "@tanstack/react-router";
import { Play, ChevronRight, Compass } from "lucide-react";
import { Button } from "@/components/ui/button";
import logo from "@/assets/logo/game-logo.webp.asset.json";
import world from "@/assets/backgrounds/home-world.webp.asset.json";
import { MissionCard } from "./GameShell";
export function HomeScreen() {
  return (
    <section className="home-screen">
      <div className="mission-position">
        <MissionCard />
      </div>
      <div className="home-title">
        <span className="adventure-eyebrow">
          <Compass /> DUNIA PENUH KEAJAIBAN
        </span>
        <h1 className="sr-only">Petualangan Bangun Datar</h1>
        <img
          className="game-logo"
          src={logo.url}
          alt="Petualangan Bangun Datar — Jelajahi Dunia, Temukan Bentuknya!"
        />
        <Button asChild className="start-button">
          <Link to="/peta">
            <Play fill="currentColor" />
            MULAI PETUALANGAN
            <ChevronRight />
          </Link>
        </Button>
      </div>
      <div className="home-landscape">
        <img
          src={world.url}
          alt="Karakter segitiga kuning menjelajahi dunia fantasi bersama teman-teman bangun datar"
          fetchPriority="high"
        />
        <Button asChild className="learn-sign" variant="secondary">
          <Link to="/materi">
            Kenali
            <br />
            Bangun Datar
            <ChevronRight />
          </Link>
        </Button>
      </div>
    </section>
  );
}
