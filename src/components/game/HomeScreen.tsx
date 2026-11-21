import { Link } from "@tanstack/react-router";
import { Play, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import logo from "@/assets/logo/game-logo.webp.asset.json";
import world from "@/assets/backgrounds/home-world.webp.asset.json";
import { MissionCard, SkyClouds } from "./GameShell";

export function HomeScreen() {
  return (
    <section className="home-screen">
      <SkyClouds />
      <div className="mission-position">
        <MissionCard />
      </div>
      <div className="home-title">
        <h1 className="sr-only">Petualangan Bangun Datar — Jelajahi Dunia, Temukan Bentuknya!</h1>
        <img
          className="game-logo"
          src={logo.url}
          alt="Petualangan Bangun Datar — Jelajahi Dunia, Temukan Bentuknya!"
          fetchPriority="high"
          draggable={false}
        />
        <Button asChild className="start-button">
          <Link to="/peta">
            <Play fill="currentColor" />
            MULAI PETUALANGAN
            <ChevronRight />
          </Link>
        </Button>
      </div>
      <div className="home-world">
        <img
          src={world.url}
          alt="Karakter segitiga kuning menjelajahi dunia fantasi bersama teman-teman bangun datar"
          fetchPriority="high"
          draggable={false}
        />
      </div>
    </section>
  );
}
