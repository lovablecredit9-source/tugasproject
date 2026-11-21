import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { Link, useLocation } from "@tanstack/react-router";
import {
  Home,
  Map,
  Trophy,
  BookOpen,
  UserRound,
  Settings,
  Star,
  Gem,
  Plus,
  ChevronRight,
  ClipboardList,
  X,
  Volume2,
  Sparkles,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Switch } from "@/components/ui/switch";
import avatar from "@/assets/characters/avatar.webp.asset.json";
import { player } from "@/lib/game/data";
import { setupOffline } from "@/lib/pwa";
const GameContext = createContext({ notice: (_title: string, _body: string) => {} });
export const useGame = () => useContext(GameContext);
export function ProgressBar({
  value,
  total,
  label,
}: {
  value: number;
  total: number;
  label: string;
}) {
  return (
    <div
      className="game-progress"
      role="progressbar"
      aria-label={label}
      aria-valuenow={value}
      aria-valuemin={0}
      aria-valuemax={total}
    >
      <span
        className={value === 8 ? "collection-fill" : value === 1 ? "mission-fill" : "xp-fill"}
      />
    </div>
  );
}
export function SkyClouds() {
  return (
    <div className="sky-clouds" aria-hidden="true">
      <span />
      <span />
      <span />
    </div>
  );
}
export function MissionCard() {
  const { notice } = useGame();
  return (
    <Button
      variant="ghost"
      className="mission-card"
      onClick={() =>
        notice(
          "Misi Hari Ini",
          "Selesaikan 3 level dengan nilai sempurna. Kemajuan contoh: 1 dari 3 level.",
        )
      }
    >
      <ClipboardList className="mission-icon" />
      <span>
        <strong>Misi Hari Ini</strong>
        <small>Selesaikan 3 level dengan nilai sempurna.</small>
        <span className="mission-progress">
          <ProgressBar value={1} total={3} label="Kemajuan misi" />
          <b>1/3</b>
        </span>
      </span>
      <ChevronRight />
    </Button>
  );
}
const menus = [
  { to: "/", label: "Beranda", icon: Home },
  { to: "/peta", label: "Peta", icon: Map },
  { to: "/prestasi", label: "Prestasi", icon: Trophy },
  { to: "/materi", label: "Materi", icon: BookOpen },
  { to: "/profil", label: "Profil", icon: UserRound },
] as const;
export function GameShell({ children }: { children: ReactNode }) {
  const [settings, setSettings] = useState(false);
  const [sound, setSound] = useState(true);
  const [motion, setMotion] = useState(true);
  const [message, setMessage] = useState<{ title: string; body: string } | null>(null);
  const path = useLocation().pathname;
  useEffect(() => {
    void setupOffline().catch(console.error);
  }, []);
  return (
    <GameContext.Provider value={{ notice: (title, body) => setMessage({ title, body }) }}>
      <div className={`game-app ${motion ? "" : "motion-off"}`}>
        <header className="game-header">
          <Link to="/profil" className="player-card" aria-label="Profil Rizki">
            <img src={avatar.url} alt="Avatar Rizki" />
            <span>
              <small>Siswa</small>
              <strong>{player.name}</strong>
              <ProgressBar value={68} total={100} label="Pengalaman pemain" />
              <small>Level {player.level}</small>
            </span>
          </Link>
          <div className="currency-group">
            <div className="currency">
              <Star className="star-icon" fill="currentColor" />
              <b>120</b>
              <Button
                size="icon"
                title="Informasi bintang"
                aria-label="Informasi bintang"
                onClick={() =>
                  setMessage({
                    title: "Bintang Petualangan",
                    body: "Kumpulkan bintang melalui hasil belajar. Saldo contoh: 120 bintang; tidak ada pembelian.",
                  })
                }
              >
                <Plus />
              </Button>
            </div>
            <div className="currency">
              <Gem className="gem-icon" />
              <b>45</b>
              <Button
                size="icon"
                title="Informasi diamond"
                aria-label="Informasi diamond"
                onClick={() =>
                  setMessage({
                    title: "Diamond",
                    body: "Hadiah petualanganmu. Saldo contoh: 45 diamond; tidak ada pembelian.",
                  })
                }
              >
                <Plus />
              </Button>
            </div>
            <Button
              className="settings-button"
              size="icon"
              title="Pengaturan"
              aria-label="Pengaturan"
              onClick={() => setSettings(true)}
            >
              <Settings />
            </Button>
          </div>
        </header>
        <main>{children}</main>
        <nav className="bottom-nav" aria-label="Navigasi utama">
          {menus.map((m) => (
            <Button
              key={m.to}
              asChild
              variant="ghost"
              className={`nav-item ${path === m.to ? "active" : ""}`}
            >
              <Link to={m.to} aria-current={path === m.to ? "page" : undefined}>
                <m.icon />
                <span>{m.label}</span>
              </Link>
            </Button>
          ))}
        </nav>
        <Dialog open={settings} onOpenChange={setSettings}>
          <DialogContent className="game-dialog">
            <DialogTitle>Pengaturan</DialogTitle>
            <DialogDescription>Petualanganmu, pilihanmu.</DialogDescription>
            <label className="setting-row">
              <span>
                <Volume2 />
                Suara permainan
              </span>
              <Switch checked={sound} onCheckedChange={setSound} aria-label="Suara permainan" />
            </label>
            <p className="text-sm text-muted-foreground">
              Suara akan digunakan saat permainan lengkap tersedia.
            </p>
            <label className="setting-row">
              <span>
                <Sparkles />
                Animasi ringan
              </span>
              <Switch checked={motion} onCheckedChange={setMotion} aria-label="Animasi ringan" />
            </label>
            <Button asChild>
              <Link to="/profil" onClick={() => setSettings(false)}>
                Download aplikasi
              </Link>
            </Button>
          </DialogContent>
        </Dialog>
        <Dialog
          open={message !== null}
          onOpenChange={(open) => {
            if (!open) setMessage(null);
          }}
        >
          <DialogContent className="game-dialog">
            <DialogTitle>{message?.title}</DialogTitle>
            <DialogDescription>{message?.body}</DialogDescription>
            <Button onClick={() => setMessage(null)}>Mengerti</Button>
          </DialogContent>
        </Dialog>
      </div>
    </GameContext.Provider>
  );
}
