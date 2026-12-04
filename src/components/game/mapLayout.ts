// Tata letak visual peta: posisi pulau di kanvas dunia dan titik tombol level
// yang mengikuti jalur pada ilustrasi pulau individual yang diunggah.
type Place = { x: number; y: number; w: number };
export type IslandLayout = {
  mobile: Place;
  desktop: Place;
  ratio: number;
  spots: [number, number][];
};

export const mapCanvas = { mobile: 326, desktop: 112 };

export const islandLayouts: IslandLayout[] = [
  {
    mobile: { x: 0, y: 0, w: 82 },
    desktop: { x: 4, y: 0, w: 38 },
    ratio: 1536 / 1024,
    spots: [
      [30, 38],
      [50, 38],
      [70, 38],
      [32, 57],
      [52, 57],
      [72, 57],
    ],
  },
  {
    mobile: { x: 18, y: 56, w: 82 },
    desktop: { x: 56, y: 8, w: 38 },
    ratio: 1536 / 1024,
    spots: [
      [29, 37],
      [49, 37],
      [69, 37],
      [32, 57],
      [52, 57],
      [72, 57],
    ],
  },
  {
    mobile: { x: 0, y: 120, w: 82 },
    desktop: { x: 6, y: 36, w: 38 },
    ratio: 1536 / 1024,
    spots: [
      [29, 40],
      [49, 40],
      [69, 40],
      [31, 59],
      [51, 59],
      [71, 59],
    ],
  },
  {
    mobile: { x: 20, y: 182, w: 78 },
    desktop: { x: 58, y: 46, w: 34 },
    ratio: 1536 / 1024,
    spots: [
      [28, 40],
      [48, 40],
      [68, 40],
      [32, 61],
      [52, 61],
      [72, 61],
    ],
  },
  {
    mobile: { x: 6, y: 246, w: 88 },
    desktop: { x: 30, y: 76, w: 40 },
    ratio: 1536 / 1024,
    spots: [
      [29, 48],
      [49, 48],
      [69, 48],
      [31, 66],
      [51, 66],
      [71, 66],
    ],
  },
];

// Jalur bertitik yang menghubungkan lencana terakhir satu pulau ke pulau berikutnya,
// melintasi langit di sisi pulau agar tidak menutupi label wilayah.
export const mapPaths = {
  mobile:
    "M57 26 C96 36 97 67 76 87 M44 87 C5 100 4 130 25 152 M58 152 C98 164 98 188 76 214 M45 214 C4 231 4 258 33 275",
  desktop:
    "M30 12 C42 8 52 12 66 22 M68 23 C58 34 48 42 33 51 M33 51 C45 48 55 50 68 60 M68 60 C78 74 69 82 58 89",
};
