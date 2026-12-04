import { useEffect, useState } from "react";
import { Trophy, Star, LockKeyhole, Download, Smartphone, BookOpen, ArrowLeft } from "lucide-react";
import { Link } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";
import avatar from "@/assets/characters/avatar.webp.asset.json";
import { shapes, playerLevel, TOTAL_LEVELS } from "@/lib/game/data";
import { useProgress } from "@/lib/game/progress";
import { useGame } from "./GameShell";
interface InstallPrompt extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: string }>;
}
export function DownloadCenter() {
  const [prompt, setPrompt] = useState<InstallPrompt | null>(null);
  const [installed, setInstalled] = useState(false);
  const { notice } = useGame();
  useEffect(() => {
    const capture = (e: Event) => {
      e.preventDefault();
      setPrompt(e as InstallPrompt);
    };
    const done = () => {
      setInstalled(true);
      setPrompt(null);
    };
    window.addEventListener("beforeinstallprompt", capture);
    window.addEventListener("appinstalled", done);
    setInstalled(window.matchMedia("(display-mode: standalone)").matches);
    return () => {
      window.removeEventListener("beforeinstallprompt", capture);
      window.removeEventListener("appinstalled", done);
    };
  }, []);
  async function install() {
    if (prompt) {
      await prompt.prompt();
      const choice = await prompt.userChoice;
      if (choice.outcome === "accepted") setInstalled(true);
      setPrompt(null);
    } else
      notice(
        "Pasang Aplikasi",
        "Pada Chrome Android, buka menu ⋮ lalu pilih Instal aplikasi atau Tambahkan ke layar utama. Pilihan ini bergantung pada dukungan browser dan tersedia setelah aplikasi diterbitkan. Mode offline perlu diuji pada aplikasi terbit.",
      );
  }
  return (
    <section className="download-center">
      <h2>DOWNLOAD APLIKASI</h2>
      <p>Nikmati Petualangan Bangun Datar langsung dari perangkat Anda.</p>
      <div className="download-options">
        <article>
          <Smartphone />
          <h3>INSTALL WEB APP</h3>
          <p>Pasang aplikasi melalui browser Android dan gunakan seperti aplikasi biasa.</p>
          <Button onClick={() => void install()} disabled={installed}>
            <Download />
            {installed ? "SUDAH TERPASANG" : "INSTALL SEKARANG"}
          </Button>
        </article>
        <article>
          <Download />
          <h3>DOWNLOAD APK ANDROID</h3>
          <p>Unduh aplikasi Android Petualangan Bangun Datar.</p>
          <Button disabled>
            <LockKeyhole />
            DOWNLOAD APK
          </Button>
          <small>Belum tersedia — menunggu build Android.</small>
        </article>
      </div>
    </section>
  );
}
export function ExtraScreen({ kind }: { kind: "prestasi" | "materi" | "profil" }) {
  const { notice } = useGame();
  const { progress, reset } = useProgress();
  const name = progress.name || "Petualang Baru";
  const perfect = Object.values(progress.bestStars).filter((s) => s === 3).length;
  const badges = [
    { name: "Penjelajah Pertama", got: progress.completed.length >= 1, text: "Selesaikan Level 1.", show: `${Math.min(1, progress.completed.length)}/1 level` },
    { name: "Ahli Bentuk", got: progress.completed.length >= 6, text: "Selesaikan semua level Pulau Bentuk.", show: `${Math.min(6, progress.completed.length)}/6 level` },
    { name: "Bintang Sempurna", got: perfect >= 3, text: "Raih 3 bintang di 3 level.", show: `${Math.min(3, perfect)}/3 level sempurna` },
    { name: "Penakluk Kastil", got: progress.completed.length >= TOTAL_LEVELS, text: "Selesaikan ke-30 level.", show: `${progress.completed.length}/${TOTAL_LEVELS} level` },
  ];
  return (
    <section className="extra-screen">
      <Button asChild variant="secondary" size="icon" aria-label="Kembali ke Beranda">
        <Link to="/">
          <ArrowLeft />
        </Link>
      </Button>
      <p className="adventure-eyebrow">PETUALANGAN BANGUN DATAR</p>
      <h1>
        {kind === "prestasi"
          ? "PRESTASI PETUALANGAN"
          : kind === "materi"
            ? "YUK, KENALI BENTUK!"
            : "PROFIL PETUALANG"}
      </h1>
      {kind === "prestasi" ? (
        <>
          <p>Setiap langkah kecil adalah pencapaian besar!</p>
          <div className="achievement-summary">
            <Trophy />
            <strong>{progress.stars}</strong>
            <span>Bintang · {progress.diamonds} diamond · {progress.completed.length}/{TOTAL_LEVELS} level</span>
          </div>
          <div className="shape-grid">
            {badges.map((b) => (
              <article className="shape-card" key={b.name}>
                {b.got ? <Star /> : <LockKeyhole />}
                <h2>{b.name}</h2>
                <p>{b.text}</p>
                <small>{b.got ? "Sudah diraih!" : b.show}</small>
              </article>
            ))}
          </div>
        </>
      ) : kind === "materi" ? (
        <>
          <p>Bentuk ada di mana-mana. Temukan di sekitarmu!</p>
          <div className="shape-grid">
            {shapes.map((s, i) => (
              <article className={`shape-card shape-${i}`} key={s.name}>
                <span className="shape-symbol">{s.symbol}</span>
                <h2>{s.name}</h2>
                <p>{s.fact}</p>
                <small>Contoh: {s.example}</small>
                <Button
                  variant="secondary"
                  onClick={() =>
                    notice(s.name, `${s.example} adalah contoh ${s.name.toLowerCase()}. ${s.fact}`)
                  }
                >
                  <BookOpen />
                  Pelajari
                </Button>
              </article>
            ))}
          </div>
        </>
      ) : (
        <>
          <div className="profile-intro">
            <img src={avatar.url} alt={`Avatar ${name}`} />
            <h2>{name}</h2>
            <p>Petualang · Level {playerLevel(progress)} · {progress.xp} XP</p>
            <span>
              {progress.stars} bintang · {progress.diamonds} diamond · {progress.completed.length}/{TOTAL_LEVELS} level
            </span>
            <small>Progres tersimpan di perangkat ini.</small>
            <Button
              variant="secondary"
              onClick={() => {
                if (window.confirm("Hapus profil dan mulai dari awal?")) reset();
              }}
            >
              Mulai ulang profil
            </Button>
          </div>
          <DownloadCenter />
        </>
      )}
    </section>
  );
}
