import { createFileRoute } from "@tanstack/react-router";
import { HomeScreen } from "@/components/game/HomeScreen";
export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Petualangan Bangun Datar — Beranda" },
      {
        name: "description",
        content: "Jelajahi dunia fantasi dan kenali bangun datar bersama karakter segitiga kuning.",
      },
      { property: "og:title", content: "Petualangan Bangun Datar — Beranda" },
      {
        property: "og:description",
        content: "Jelajahi Dunia, Temukan Bentuknya! Game edukasi untuk SD kelas 2–3.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: HomeScreen,
});
