/** Bank soal 30 level: tiap level 5 kategori (identifikasi, klasifikasi, ciri, sisi-sudut, kehidupan sehari-hari). */
export type ShapeKind = "persegi" | "persegi panjang" | "segitiga" | "lingkaran";
export const SHAPE_KINDS: ShapeKind[] = ["persegi", "persegi panjang", "segitiga", "lingkaran"];
export const shapeLabel = (s: ShapeKind) => s.charAt(0).toUpperCase() + s.slice(1);
export const SHAPE_COLORS = ["#ffc928", "#2f80ff", "#ff5d73", "#35c26b", "#9b5cff", "#ff8a1f"];

export type Visual =
  | { kind: "shape"; shape: ShapeKind; color: string; rotate: number }
  | { kind: "row"; shapes: { shape: ShapeKind; color: string }[] }
  | { kind: "emoji"; value: string };
export type Question = {
  category: "Identifikasi" | "Klasifikasi" | "Ciri-ciri" | "Sisi dan sudut" | "Kehidupan sehari-hari";
  prompt: string;
  visual?: Visual;
  options: string[];
  answer: number;
  explain: string;
};

const FACT: Record<ShapeKind, string> = {
  persegi: "Persegi punya 4 sisi sama panjang dan 4 sudut.",
  "persegi panjang": "Persegi panjang punya 2 sisi panjang dan 2 sisi pendek yang berhadapan sama panjang.",
  segitiga: "Segitiga punya 3 sisi lurus dan 3 sudut.",
  lingkaran: "Lingkaran punya garis tepi melengkung, tanpa sisi lurus dan tanpa sudut.",
};

/** Bentuk yang ditebak pada soal identifikasi, per pulau dan urutan level. */
const IDENTIFY: ShapeKind[][] = [
  ["persegi", "segitiga", "persegi panjang", "lingkaran", "persegi", "segitiga"],
  ["persegi", "persegi panjang", "persegi", "persegi panjang", "persegi panjang", "persegi"],
  ["segitiga", "persegi", "segitiga", "lingkaran", "segitiga", "persegi panjang"],
  ["lingkaran", "persegi", "lingkaran", "segitiga", "lingkaran", "persegi panjang"],
  ["persegi panjang", "segitiga", "lingkaran", "persegi", "segitiga", "lingkaran"],
];
const IDENTIFY_PROMPT = [
  "Bentuk apakah ini?",
  "Apa nama bangun datar ini?",
  "Tebak nama bentuk ini!",
  "Bangun datar ini bernama…",
  "Lihat gambarnya. Bentuk apa ini?",
  "Sebutkan nama bentuk ini!",
];
const CLASSIFY_TARGET: ShapeKind[] = ["segitiga", "persegi", "segitiga", "lingkaran", "persegi panjang"];

type Trait = [prompt: string, right: string, wrong: string[], explain: string];
const TRAITS: Trait[][] = [
  [
    ["Bentuk mana yang tidak punya sudut?", "Lingkaran", ["Persegi", "Segitiga", "Persegi panjang"], "Lingkaran melengkung, jadi tidak punya sudut."],
    ["Bentuk mana yang punya 3 sisi?", "Segitiga", ["Persegi", "Lingkaran", "Persegi panjang"], "Segitiga artinya bentuk bersisi tiga."],
    ["Bentuk mana yang keempat sisinya sama panjang?", "Persegi", ["Persegi panjang", "Segitiga", "Lingkaran"], "Semua sisi persegi sama panjang."],
    ["Bentuk mana yang punya 2 sisi panjang dan 2 sisi pendek?", "Persegi panjang", ["Persegi", "Segitiga", "Lingkaran"], "Persegi panjang punya pasangan sisi panjang dan pendek."],
    ["Bentuk mana yang garis tepinya melengkung?", "Lingkaran", ["Segitiga", "Persegi", "Persegi panjang"], "Tepi lingkaran melengkung tanpa ujung."],
    ["Bentuk mana yang sisinya paling sedikit?", "Segitiga", ["Persegi", "Persegi panjang", "Lingkaran"], "Segitiga hanya punya 3 sisi."],
  ],
  [
    ["Sisi-sisi persegi panjangnya…", "Sama panjang semua", ["Berbeda semua", "Hanya dua", "Melengkung"], "Persegi: keempat sisinya sama panjang."],
    ["Sisi persegi panjang yang berhadapan…", "Sama panjang", ["Selalu berbeda", "Melengkung", "Tidak ada"], "Sisi atas = sisi bawah, sisi kiri = sisi kanan."],
    ["Sudut pada persegi berbentuk…", "Siku-siku", ["Melengkung", "Tumpul semua", "Tidak ada"], "Keempat sudut persegi adalah sudut siku-siku seperti pojok buku."],
    ["Apa beda persegi dan persegi panjang?", "Panjang sisinya", ["Jumlah sisinya", "Jumlah sudutnya", "Warnanya"], "Keduanya punya 4 sisi dan 4 sudut; bedanya panjang sisinya."],
    ["Persegi dan persegi panjang sama-sama punya…", "4 sudut siku-siku", ["3 sisi", "Tepi melengkung", "Tanpa sudut"], "Keduanya punya 4 sudut siku-siku."],
    ["Jika persegi panjang dipotong tepat di tengah, bisa menjadi…", "Dua persegi", ["Dua lingkaran", "Satu segitiga", "Tiga lingkaran"], "Persegi panjang yang panjangnya 2 kali lebarnya bisa jadi dua persegi."],
  ],
  [
    ["Segitiga yang ketiga sisinya sama panjang disebut segitiga…", "Sama sisi", ["Siku-siku", "Bulat", "Panjang"], "Segitiga sama sisi: tiga sisinya sama panjang."],
    ["Segitiga yang punya sudut seperti pojok buku disebut segitiga…", "Siku-siku", ["Sama sisi", "Bulat", "Persegi"], "Sudut pojok buku disebut sudut siku-siku."],
    ["Segitiga sama kaki punya berapa sisi yang sama panjang?", "2", ["3", "0", "4"], "Segitiga sama kaki punya 2 sisi sama panjang."],
    ["Sisi segitiga berupa garis…", "Lurus", ["Melengkung", "Bergelombang", "Tidak ada"], "Semua sisi segitiga adalah garis lurus."],
    ["Titik pertemuan dua sisi segitiga disebut…", "Sudut", ["Pusat", "Diameter", "Tepi"], "Dua sisi bertemu membentuk sudut."],
    ["Dua segitiga siku-siku yang sama bisa disusun menjadi…", "Persegi panjang", ["Lingkaran", "Segitiga kecil", "Bulan"], "Dua segitiga siku-siku yang sama dapat membentuk persegi panjang."],
  ],
  [
    ["Titik tepat di tengah lingkaran disebut…", "Titik pusat", ["Sudut", "Sisi", "Ujung"], "Titik pusat berjarak sama ke seluruh tepi lingkaran."],
    ["Garis dari titik pusat ke tepi lingkaran disebut…", "Jari-jari", ["Diameter", "Sisi", "Sudut"], "Jari-jari menghubungkan pusat dengan tepi."],
    ["Garis dari tepi ke tepi melewati pusat disebut…", "Diameter", ["Jari-jari", "Sudut", "Sisi"], "Diameter melewati titik pusat lingkaran."],
    ["Semua jari-jari pada satu lingkaran panjangnya…", "Sama", ["Berbeda", "Makin pendek", "Tidak ada"], "Itulah sebabnya lingkaran sangat bulat."],
    ["Mengapa roda dibuat berbentuk lingkaran?", "Agar mudah menggelinding", ["Agar punya sudut", "Agar berat", "Agar lancip"], "Lingkaran tanpa sudut sehingga mudah berputar."],
    ["Diameter sama dengan berapa jari-jari?", "2 jari-jari", ["1 jari-jari", "3 jari-jari", "4 jari-jari"], "Diameter = jari-jari + jari-jari."],
  ],
  [
    ["Rumah sederhana bisa digambar dari persegi dan…", "Segitiga", ["Lingkaran saja", "Titik", "Garis lengkung"], "Atapnya segitiga, dindingnya persegi."],
    ["Bentuk mana yang punya sudut paling banyak?", "Persegi", ["Segitiga", "Lingkaran", "Garis"], "Persegi punya 4 sudut, segitiga 3, lingkaran 0."],
    ["Bentuk mana yang tidak punya sisi lurus?", "Lingkaran", ["Persegi panjang", "Segitiga", "Persegi"], "Tepi lingkaran melengkung."],
    ["Bentuk yang punya 4 sisi tetapi sisinya tidak sama semua adalah…", "Persegi panjang", ["Persegi", "Segitiga", "Lingkaran"], "Persegi panjang punya sisi panjang dan pendek."],
    ["Robot dari 2 persegi dan 2 lingkaran memiliki berapa bentuk?", "4", ["2", "3", "6"], "2 persegi + 2 lingkaran = 4 bentuk."],
    ["Bentuk mana yang semua sisinya lurus dan berjumlah 3?", "Segitiga", ["Persegi", "Lingkaran", "Persegi panjang"], "Tiga sisi lurus = segitiga."],
  ],
];

type Count = [prompt: string, right: number, explain: string];
function countQuestion(island: number, j: number): Count {
  if (island === 0) {
    const list: Count[] = [
      ["Berapa sisi segitiga?", 3, "Segitiga punya 3 sisi."],
      ["Berapa sudut persegi?", 4, "Persegi punya 4 sudut."],
      ["Berapa sudut lingkaran?", 0, "Lingkaran tidak punya sudut."],
      ["Berapa sisi persegi panjang?", 4, "Persegi panjang punya 4 sisi."],
      ["Ada 2 segitiga. Berapa jumlah sudutnya?", 6, "3 + 3 = 6 sudut."],
      ["Ada 2 persegi. Berapa jumlah sisinya?", 8, "4 + 4 = 8 sisi."],
    ];
    return list[j] ?? list[0]!;
  }
  if (island === 1) {
    const n = j + 2;
    const shape = j % 2 === 0 ? "persegi" : "persegi panjang";
    const part = j % 3 === 0 ? "sudut" : "sisi";
    return [`Ada ${n} ${shape}. Berapa jumlah semua ${part}nya?`, n * 4, `Satu ${shape} punya 4 ${part}. ${n} × 4 = ${n * 4}.`];
  }
  if (island === 2) {
    const sides = [[3, 3, 3], [2, 3, 4], [4, 4, 2], [5, 3, 4], [2, 2, 2], [6, 4, 5]][j] ?? [3, 3, 3];
    const [a, b, c] = sides as [number, number, number];
    return [`Sisi segitiga ${a} cm, ${b} cm, dan ${c} cm. Berapa kelilingnya (cm)?`, a + b + c, `Keliling = jumlah semua sisi: ${a} + ${b} + ${c} = ${a + b + c} cm.`];
  }
  if (island === 3) {
    const r = j + 2;
    return j % 2 === 0
      ? [`Jari-jari lingkaran ${r} cm. Berapa diameternya (cm)?`, r * 2, `Diameter = 2 × jari-jari = 2 × ${r} = ${r * 2} cm.`]
      : [`Diameter lingkaran ${r * 2} cm. Berapa jari-jarinya (cm)?`, r, `Jari-jari = setengah diameter = ${r * 2} : 2 = ${r} cm.`];
  }
  const list: Count[] = [
    ["1 persegi dan 1 segitiga. Berapa jumlah sisinya?", 7, "4 + 3 = 7 sisi."],
    ["1 lingkaran dan 1 segitiga. Berapa jumlah sudutnya?", 3, "0 + 3 = 3 sudut."],
    ["2 persegi panjang dan 1 segitiga. Berapa jumlah sisinya?", 11, "4 + 4 + 3 = 11 sisi."],
    ["1 persegi dan 1 lingkaran. Berapa jumlah sisi lurusnya?", 4, "Persegi 4 sisi, lingkaran 0 sisi lurus."],
    ["Ada 3 segitiga. Berapa jumlah sudutnya?", 9, "3 + 3 + 3 = 9 sudut."],
    ["Persegi, persegi panjang, dan segitiga. Berapa jumlah sisinya?", 11, "4 + 4 + 3 = 11 sisi."],
  ];
  return list[j] ?? list[0]!;
}

type Daily = [emoji: string, name: string, shape: ShapeKind, explain: string];
const DAILY: Daily[][] = [
  [
    ["🕐", "Jam dinding", "lingkaran", "Jam dinding bulat seperti lingkaran."],
    ["🏠", "Atap rumah", "segitiga", "Atap rumah sering berbentuk segitiga."],
    ["🚪", "Pintu", "persegi panjang", "Pintu tinggi dan lebarnya berbeda, berbentuk persegi panjang."],
    ["🎲", "Sisi dadu", "persegi", "Setiap sisi dadu berbentuk persegi."],
    ["🍕", "Potongan pizza", "segitiga", "Potongan pizza punya 3 ujung seperti segitiga."],
    ["🪙", "Koin", "lingkaran", "Koin berbentuk lingkaran."],
  ],
  [
    ["📺", "Layar televisi", "persegi panjang", "Layar televisi lebih lebar daripada tingginya."],
    ["🧇", "Wafel", "persegi", "Wafel ini sisinya sama panjang."],
    ["📖", "Buku", "persegi panjang", "Sampul buku berbentuk persegi panjang."],
    ["🪟", "Jendela kotak", "persegi", "Jendela ini keempat sisinya sama panjang."],
    ["📱", "Telepon genggam", "persegi panjang", "Telepon genggam panjang dan ramping."],
    ["🟨", "Ubin kuning", "persegi", "Ubin lantai ini berbentuk persegi."],
  ],
  [
    ["⛺", "Tenda", "segitiga", "Bagian depan tenda berbentuk segitiga."],
    ["⚠️", "Rambu peringatan", "segitiga", "Rambu peringatan berbentuk segitiga."],
    ["🔺", "Penanda jalur", "segitiga", "Penanda ini punya 3 sisi."],
    ["📐", "Penggaris segitiga", "segitiga", "Penggaris ini berbentuk segitiga siku-siku."],
    ["🧀", "Potongan keju", "segitiga", "Potongan keju ini sisinya tiga."],
    ["🏔️", "Puncak gunung", "segitiga", "Gunung terlihat seperti segitiga."],
  ],
  [
    ["⚽", "Bola", "lingkaran", "Bola terlihat bulat seperti lingkaran."],
    ["🍩", "Donat", "lingkaran", "Donat berbentuk lingkaran."],
    ["🎯", "Papan target", "lingkaran", "Papan target terdiri dari lingkaran-lingkaran."],
    ["🍪", "Kue kering", "lingkaran", "Kue kering ini bulat."],
    ["🛞", "Roda", "lingkaran", "Roda berbentuk lingkaran agar mudah berputar."],
    ["🍊", "Jeruk", "lingkaran", "Jeruk terlihat bulat."],
  ],
  [
    ["🏳️", "Bendera", "persegi panjang", "Bendera berbentuk persegi panjang."],
    ["♟️", "Papan catur", "persegi", "Papan catur sisinya sama panjang."],
    ["🥧", "Kue pai utuh", "lingkaran", "Kue pai utuh berbentuk lingkaran."],
    ["💳", "Kartu", "persegi panjang", "Kartu berbentuk persegi panjang."],
    ["🔻", "Bendera kecil", "segitiga", "Bendera kecil ini berbentuk segitiga."],
    ["🖼️", "Bingkai foto", "persegi panjang", "Bingkai foto ini berbentuk persegi panjang."],
  ],
];

function rotate<T>(all: T[], seed: number): T[] {
  const r = ((seed % all.length) + all.length) % all.length;
  return [...all.slice(r), ...all.slice(0, r)];
}
function choice(right: string, wrong: string[], seed: number) {
  const options = rotate([right, ...wrong.slice(0, 3)], seed);
  return { options, answer: options.indexOf(right) };
}
function numbers(right: number, seed: number) {
  const cands = [right + 1, right - 1, right + 2, right + 3].filter((n) => n >= 0 && n !== right);
  return choice(String(right), cands.slice(0, 3).map(String), seed);
}
/** Generator deterministik kecil (tanpa Math.random) agar soal sama setelah dimuat ulang. */
export function seeded(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function buildQuestions(level: number): Question[] {
  const island = Math.min(4, Math.floor((level - 1) / 6));
  const j = (level - 1) % 6;
  const qs: Question[] = [];
  const names = SHAPE_KINDS.map(shapeLabel);

  const id = IDENTIFY[island]![j]!;
  qs.push({
    category: "Identifikasi",
    prompt: IDENTIFY_PROMPT[j]!,
    visual: { kind: "shape", shape: id, color: SHAPE_COLORS[(level + 1) % SHAPE_COLORS.length]!, rotate: island === 2 ? j * 25 : j * 8 },
    ...choice(shapeLabel(id), names.filter((n) => n !== shapeLabel(id)), level),
    explain: FACT[id],
  });

  const rand = seeded(level * 131 + 7);
  const target = island === 0 ? SHAPE_KINDS[j % 4]! : CLASSIFY_TARGET[island]!;
  const row = Array.from({ length: 5 + (j % 3) }, (_, k) => ({
    shape: SHAPE_KINDS[Math.floor(rand() * 4)]!,
    color: SHAPE_COLORS[k % SHAPE_COLORS.length]!,
  }));
  if (!row.some((r) => r.shape === target)) row[Math.floor(rand() * row.length)]!.shape = target;
  const c = row.filter((r) => r.shape === target).length;
  qs.push({
    category: "Klasifikasi",
    prompt: `Ada berapa ${target} pada gambar?`,
    visual: { kind: "row", shapes: row },
    ...numbers(c, level + 1),
    explain: `Hitung satu per satu: ada ${c} ${target}. ${FACT[target]}`,
  });

  const [tp, tr, tw, te] = TRAITS[island]![j]!;
  qs.push({ category: "Ciri-ciri", prompt: tp, ...choice(tr, tw, level + 2), explain: te });

  const [cp, cr, ce] = countQuestion(island, j);
  qs.push({ category: "Sisi dan sudut", prompt: cp, ...numbers(cr, level + 3), explain: ce });

  const [emoji, name, shape, de] = DAILY[island]![j]!;
  qs.push({
    category: "Kehidupan sehari-hari",
    prompt: `${name} ini berbentuk apa?`,
    visual: { kind: "emoji", value: emoji },
    ...choice(shapeLabel(shape), names.filter((n) => n !== shapeLabel(shape)), level + 4),
    explain: de,
  });
  return qs;
}

/** Benda sehari-hari yang dipakai sebagai koleksi pada misi "temukan benda". */
export const OBJECTS: Record<ShapeKind, string[]> = {
  lingkaran: ["🕐", "⚽", "🍩", "🪙", "🍪", "🍊"],
  persegi: ["🎲", "🧇", "🟨", "🪟", "🟦", "🔲"],
  "persegi panjang": ["🚪", "📺", "📱", "📖", "💳", "🏳️"],
  segitiga: ["⛺", "🍕", "🔺", "📐", "🧀", "⚠️"],
};
