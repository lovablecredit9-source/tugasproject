import { useEffect, useState } from "react";
import { Trophy, Star, LockKeyhole, Download, Smartphone, BookOpen, ArrowLeft, Pencil, Users, IdCard, GraduationCap, UserRound, Gem, Zap, History } from "lucide-react";
import { Link } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { avatarOf } from "@/lib/game/avatars";
import { GROUP } from "@/lib/game/group";
import { AvatarPicker } from "./AvatarPicker";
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
  const { progress } = useProgress();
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
          <PlayerProfile badges={badges} />
          <GroupIdentity />
          <DownloadCenter />
        </>
      )}
    </section>
  );
}

function EditProfile({ open, onOpenChange }: { open: boolean; onOpenChange: (open: boolean) => void }) {
  const { progress, updateProfile } = useProgress();
  const [name, setName] = useState(progress.name);
  const [pick, setPick] = useState(progress.avatar);
  useEffect(() => {
    if (open) {
      setName(progress.name);
      setPick(progress.avatar);
    }
  }, [open, progress.name, progress.avatar]);
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="game-dialog profile-setup">
        <DialogTitle>Edit Profil</DialogTitle>
        <DialogDescription>Ganti nama petualang dan pilih avatarmu.</DialogDescription>
        <form
          className="setup-form"
          onSubmit={(e) => {
            e.preventDefault();
            if (!name.trim()) return;
            updateProfile(name, pick);
            onOpenChange(false);
          }}
        >
          <label htmlFor="edit-name">Nama petualang</label>
          <Input id="edit-name" value={name} maxLength={20} onChange={(e) => setName(e.target.value)} />
          <span>Pilihan avatar</span>
          <AvatarPicker value={pick} onChange={setPick} />
          <div className="edit-actions">
            <Button type="button" variant="secondary" onClick={() => onOpenChange(false)}>
              BATAL
            </Button>
            <Button type="submit" className="start-button" disabled={!name.trim()}>
              SIMPAN
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}

function PlayerProfile({ badges }: { badges: { name: string; got: boolean }[] }) {
  const { progress, reset } = useProgress();
  const [editing, setEditing] = useState(false);
  const name = progress.name || "Petualang Baru";
  const recent = [...progress.history].reverse().slice(0, 5);
  const got = badges.filter((b) => b.got);
  return (
    <div className="profile-intro">
      <img src={avatarOf(progress.avatar).url} alt={`Avatar ${name}`} />
      <h2>{name}</h2>
      <p>Petualang · Level {playerLevel(progress)}</p>
      <Button className="start-button edit-profile" onClick={() => setEditing(true)}>
        <Pencil />
        EDIT PROFIL
      </Button>
      <div className="profile-stats">
        <span><Zap /> <b>{progress.xp}</b> XP</span>
        <span><Star /> <b>{progress.stars}</b> Bintang</span>
        <span><Gem /> <b>{progress.diamonds}</b> Diamond</span>
        <span><Trophy /> <b>{progress.completed.length}/{TOTAL_LEVELS}</b> Level</span>
      </div>
      <div className="profile-block">
        <h3>Level selesai</h3>
        <p>{progress.completed.length ? progress.completed.map((n) => `Level ${n}`).join(", ") : "Belum ada level yang diselesaikan."}</p>
      </div>
      <div className="profile-block">
        <h3><History /> Riwayat permainan</h3>
        {recent.length ? (
          <ul>
            {recent.map((h) => (
              <li key={`${h.date}-${h.level}`}>
                Level {h.level} · {h.correct}/{h.total} benar · {h.stars} bintang ·{" "}
                {new Date(h.date).toLocaleDateString("id-ID", { day: "numeric", month: "short" })}
              </li>
            ))}
          </ul>
        ) : (
          <p>Belum ada permainan. Ayo mulai dari Level 1!</p>
        )}
      </div>
      <div className="profile-block">
        <h3>Prestasi</h3>
        <p>{got.length ? got.map((b) => b.name).join(", ") : "Belum ada lencana. Selesaikan level untuk meraihnya."}</p>
      </div>
      <small>Progres tersimpan di perangkat ini.</small>
      <Button
        variant="secondary"
        onClick={() => {
          if (window.confirm("Hapus profil dan mulai dari awal?")) reset();
        }}
      >
        Mulai ulang profil
      </Button>
      <EditProfile open={editing} onOpenChange={setEditing} />
    </div>
  );
}

function GroupIdentity() {
  return (
    <section className="group-card" aria-labelledby="group-title">
      <h2 id="group-title">
        <Users /> IDENTITAS KELOMPOK
      </h2>
      <p className="group-name">
        Nama Kelompok: <b>{GROUP.name}</b>
      </p>
      <ul className="group-members">
        {GROUP.members.map((m, i) => (
          <li key={m.nim}>
            <span className="member-no">{i + 1}</span>
            <UserRound />
            <span>
              <strong>{m.name}</strong>
              <small>
                <IdCard /> NIM: {m.nim}
              </small>
            </span>
          </li>
        ))}
      </ul>
      <div className="group-course">
        <p>
          <BookOpen /> Mata Kuliah: <b>{GROUP.course}</b>
        </p>
        <p>
          <GraduationCap /> Dosen Pengampu: <b>{GROUP.lecturer}</b>
        </p>
      </div>
    </section>
  );
}
