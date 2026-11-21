import bentuk from "@/assets/islands/pulau-bentuk.png.asset.json";
import hutan from "@/assets/islands/hutan-segi-empat.png.asset.json";
import gunung from "@/assets/islands/pegunungan-segitiga.png.asset.json";
import danau from "@/assets/islands/danau-lingkaran.png.asset.json";
import kastil from "@/assets/islands/kastil-geometri.png.asset.json";
export const player = {
  name: "Rizki",
  level: 3,
  stars: 120,
  diamonds: 45,
  experience: 68,
  mission: 1,
  missionTarget: 3,
  collection: 8,
  collectionTarget: 24,
};
export const islands = [
  { name: "Pulau Bentuk", theme: "Mengenal bentuk dasar", image: bentuk.url, first: 1 },
  {
    name: "Hutan Segi Empat",
    theme: "Sisi, sudut, dan jenis segi empat",
    image: hutan.url,
    first: 7,
  },
  {
    name: "Pegunungan Segitiga",
    theme: "Jenis segitiga dan keliling",
    image: gunung.url,
    first: 13,
  },
  { name: "Danau Lingkaran", theme: "Jari-jari, diameter, dan luas", image: danau.url, first: 19 },
  { name: "Kastil Geometri", theme: "Gabungan bentuk dan luas", image: kastil.url, first: 25 },
];
export function isLevelUnlocked(level: number) {
  return level === 1;
}
export const shapes = [
  {
    name: "Persegi",
    symbol: "□",
    sides: 4,
    corners: 4,
    example: "Ubin lantai",
    fact: "Keempat sisinya sama panjang.",
  },
  {
    name: "Persegi panjang",
    symbol: "▭",
    sides: 4,
    corners: 4,
    example: "Papan tulis",
    fact: "Dua pasang sisi yang berhadapan sama panjang.",
  },
  {
    name: "Segitiga",
    symbol: "△",
    sides: 3,
    corners: 3,
    example: "Rambu lalu lintas",
    fact: "Memiliki tiga sisi dan tiga sudut.",
  },
  {
    name: "Lingkaran",
    symbol: "○",
    sides: 0,
    corners: 0,
    example: "Jam dinding",
    fact: "Tidak memiliki sisi lurus dan tidak memiliki sudut.",
  },
];
