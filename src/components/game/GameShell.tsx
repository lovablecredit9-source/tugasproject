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
import { avatarOf } from "@/lib/game/avatars";
import { AvatarPicker } from "./AvatarPicker";
import { MISSION_TARGET, missionToday, playerLevel, xpInLevel, XP_PER_PLAYER_LEVEL } from "@/lib/game/data";
import { ProgressProvider, useProgress } from "@/lib/game/progress";
import { Input } from "@/components/ui/input";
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
      <span style={{ width: `${total > 0 ? Math.min(100, (value / total) * 100) : 0}%` }} />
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
  const { progress } = useProgress();
  const done = missionToday(progress);
  return (
    <Button
      variant="ghost"
      className="mission-card"
      onClick={() =>
        notice(
          "Misi Hari Ini",
          `Selesaikan ${MISSION_TARGET} level dengan nilai sempurna (3 bintang) hari ini. Kemajuanmu: ${done} dari ${MISSION_TARGET} level.`,
        )
      }
    >
      <ClipboardList className="mission-icon" />
      <span>
        <strong>Misi Hari Ini</strong>
        <small>Selesaikan 3 level dengan nilai sempurna.</small>
        <span className="mission-progress">
          <ProgressBar value={done} total={MISSION_TARGET} label="Kemajuan misi" />
          <b>
            {done}/{MISSION_TARGET}
          </b>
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
  return (
    <ProgressProvider>
      <Shell>{children}</Shell>
    </ProgressProvider>
  );
}
function ProfileSetup() {
  const { progress, ready, createProfile } = useProgress();
  const [name, setName] = useState("");
  const [pick, setPick] = useState("segitiga");
  const open = ready && !progress.name;
  return (
    <Dialog open={open}>
      <DialogContent className="game-dialog profile-setup" onInteractOutside={(e) => e.preventDefault()} onEscapeKeyDown={(e) => e.preventDefault()}>
        <img src={avatarOf(pick).url} alt={`Avatar terpilih: ${avatarOf(pick).label}`} className="setup-avatar" />
        <DialogTitle>Halo, Petualang Baru!</DialogTitle>
        <DialogDescription>Tulis nama panggilanmu untuk memulai petualangan.</DialogDescription>
        <form
          className="setup-form"
          onSubmit={(e) => {
            e.preventDefault();
            if (name.trim()) createProfile(name, pick);
          }}
        >
          <label htmlFor="player-name">Nama panggilan</label>
          <Input id="player-name" value={name} maxLength={20} autoFocus placeholder="Contoh: nama panggilanmu" onChange={(e) => setName(e.target.value)} />
          <span>Pilih avatar</span>
          <AvatarPicker value={pick} onChange={setPick} />
          <Button type="submit" className="start-button" disabled={!name.trim()}>
            MULAI BERMAIN
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  );
}
function Shell({ children }: { children: ReactNode }) {
  const { progress, setMuted } = useProgress();
  const displayName = progress.name || "Petualang Baru";
  const [settings, setSettings] = useState(false);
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
          <Link to="/profil" className="player-card" aria-label={`Profil ${displayName}`}>
            <img src={avatarOf(progress.avatar).url} alt={`Avatar ${displayName}`} />
            <span>
              <small>Petualang</small>
              <strong>{displayName}</strong>
              <ProgressBar value={xpInLevel(progress)} total={XP_PER_PLAYER_LEVEL} label="Pengalaman pemain" />
              <small>Level {playerLevel(progress)}</small>
            </span>
          </Link>
          <div className="currency-group">
            <div className="currency">
              <Star className="star-icon" fill="currentColor" />
              <b>{progress.stars}</b>
              <Button
                size="icon"
                title="Informasi bintang"
                aria-label="Informasi bintang"
                onClick={() =>
                  setMessage({
                    title: "Bintang Petualangan",
                    body: "Dapatkan 1–3 bintang setiap menyelesaikan level di Peta. Bintang tidak bisa dibeli.",
                  })
                }
              >
                <Plus />
              </Button>
            </div>
            <div className="currency">
              <Gem className="gem-icon" />
              <b>{progress.diamonds}</b>
              <Button
                size="icon"
                title="Informasi diamond"
                aria-label="Informasi diamond"
                onClick={() =>
                  setMessage({
                    title: "Diamond",
                    body: "Dapatkan 1 diamond saat pertama kali meraih 3 bintang di sebuah level. Diamond tidak bisa dibeli.",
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
        <ProfileSetup />
        <Dialog open={settings} onOpenChange={setSettings}>
          <DialogContent className="game-dialog">
            <DialogTitle>Pengaturan</DialogTitle>
            <DialogDescription>Petualanganmu, pilihanmu.</DialogDescription>
            <label className="setting-row">
              <span>
                <Volume2 />
                Suara permainan
              </span>
              <Switch checked={!progress.muted} onCheckedChange={(on) => setMuted(!on)} aria-label="Suara permainan" />
            </label>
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
