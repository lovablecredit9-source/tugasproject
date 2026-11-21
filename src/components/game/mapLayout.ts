// Tata letak visual peta: posisi pulau di kanvas dunia dan titik tombol level
// yang menempel tepat di atas lencana level pada gambar pulau resmi.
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
    ratio: 503 / 407,
    spots: [
      [25.4, 56],
      [51.5, 48.5],
      [74.4, 53.7],
    ],
  },
  {
    mobile: { x: 18, y: 56, w: 82 },
    desktop: { x: 56, y: 8, w: 38 },
    ratio: 483 / 433,
    spots: [
      [34.6, 39.8],
      [50.3, 47.8],
      [70.1, 49.2],
      [27.8, 60.1],
      [51.7, 65.1],
      [76.6, 65.3],
    ],
  },
  {
    mobile: { x: 0, y: 120, w: 82 },
    desktop: { x: 6, y: 36, w: 38 },
    ratio: 450 / 395,
    spots: [
      [36.9, 44.3],
      [63, 44.4],
      [87.2, 47.8],
      [36.9, 68.2],
      [60.3, 67.2],
      [81.1, 65.9],
    ],
  },
  {
    mobile: { x: 20, y: 182, w: 78 },
    desktop: { x: 58, y: 46, w: 34 },
    ratio: 392 / 375,
    spots: [
      [22.4, 49.9],
      [48.5, 55],
      [74.5, 51.9],
      [28.1, 70.3],
      [55, 72],
      [79, 70.3],
    ],
  },
  {
    mobile: { x: 6, y: 246, w: 88 },
    desktop: { x: 30, y: 76, w: 40 },
    ratio: 454 / 408,
    spots: [
      [29.8, 59.2],
      [48.8, 60.8],
      [68.5, 59.9],
      [30, 77],
      [50.4, 77.9],
      [69.8, 77.8],
    ],
  },
];

// Jalur bertitik yang menghubungkan lencana terakhir satu pulau ke pulau berikutnya,
// melintasi langit di sisi pulau agar tidak menutupi label wilayah.
export const mapPaths = {
  mobile:
    "M69.4 36.5 C95 40 97 70 80.4 85.7 M33.7 101.0 C4 108 2 140 23.8 149.7 M78.7 156.9 C98 163 98 200 83.7 215.7 M35.2 236.4 C3 244 2 280 26.2 290.1",
  desktop:
    "M35.8 15.0 C45 11 56 13 66.2 19.6 M65.5 31.2 C61 44 50 50 42.5 51.4 M40.6 60.2 C48 65 56 67 62.7 63.8 M69.4 72.0 C76 84 69 95 61.1 96.8",
};
