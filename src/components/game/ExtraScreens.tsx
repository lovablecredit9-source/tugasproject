import { useEffect, useState } from "react";
import { Trophy, Star, LockKeyhole, Download, Smartphone, BookOpen, ArrowLeft } from "lucide-react";
import { Link } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";
import avatar from "@/assets/characters/avatar.webp.asset.json";
import { shapes, player } from "@/lib/game/data";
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
            <strong>120</strong>
            <span>Bintang petualangan</span>
          </div>
          <div className="shape-grid">
            {["Penjelajah Pertama", "Ahli Bentuk", "Bintang Sempurna"].map((name, i) => (
              <article className="shape-card" key={name}>
                {i === 0 ? <Star /> : <LockKeyhole />}
                <h2>{name}</h2>
                <p>
                  {i === 0
                    ? "Mulai perjalananmu di Pulau Bentuk."
                    : "Selesaikan petualangan untuk meraih lencana ini."}
                </p>
                <small>{i === 0 ? "Kemajuan contoh" : "Belum diraih"}</small>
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
            <img src={avatar.url} alt="Avatar Rizki" />
            <h2>{player.name}</h2>
            <p>Siswa · Level {player.level}</p>
            <span>120 bintang · 45 diamond</span>
            <small>Profil dan kemajuan contoh</small>
          </div>
          <DownloadCenter />
        </>
      )}
    </section>
  );
}
