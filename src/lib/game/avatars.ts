import segitiga from "@/assets/characters/avatar.webp.asset.json";
import rambutHitam from "@/assets/characters/avatars/anak-rambut-hitam.webp.asset.json";
import rambutPanjang from "@/assets/characters/avatars/anak-rambut-panjang.webp.asset.json";
import topi from "@/assets/characters/avatars/anak-topi.webp.asset.json";
import kacamata from "@/assets/characters/avatars/anak-kacamata.webp.asset.json";
import bajuBiru from "@/assets/characters/avatars/anak-baju-biru.webp.asset.json";
import bajuHijau from "@/assets/characters/avatars/anak-baju-hijau.webp.asset.json";
import petualang from "@/assets/characters/avatars/anak-petualang.webp.asset.json";
import lucu from "@/assets/characters/avatars/anak-lucu.webp.asset.json";

/** Pilihan avatar pemain. "segitiga" adalah avatar bawaan dari karakter utama. */
export const AVATARS = [
  { id: "segitiga", label: "Segitiga kuning", url: segitiga.url },
  { id: "rambut-hitam", label: "Anak laki-laki berambut hitam", url: rambutHitam.url },
  { id: "rambut-panjang", label: "Anak perempuan berambut panjang", url: rambutPanjang.url },
  { id: "topi", label: "Anak laki-laki bertopi", url: topi.url },
  { id: "kacamata", label: "Anak perempuan berkacamata", url: kacamata.url },
  { id: "baju-biru", label: "Anak berbaju biru", url: bajuBiru.url },
  { id: "baju-hijau", label: "Anak berbaju hijau", url: bajuHijau.url },
  { id: "petualang", label: "Anak petualang", url: petualang.url },
  { id: "lucu", label: "Anak lucu", url: lucu.url },
] as const;

export const AVATAR_IDS: readonly string[] = AVATARS.map((a) => a.id);

export function avatarOf(id: string) {
  return AVATARS.find((a) => a.id === id) ?? AVATARS[0];
}
