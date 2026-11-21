import { createFileRoute } from "@tanstack/react-router";
import { MapScreen } from "@/components/game/MapScreen";
export const Route = createFileRoute("/peta")({
  head: () => ({
    meta: [
      { title: "Peta Petualangan — Petualangan Bangun Datar" },
      {
        name: "description",
        content: "Peta Petualangan dalam game edukasi Petualangan Bangun Datar untuk anak SD.",
      },
      { property: "og:title", content: "Peta Petualangan — Petualangan Bangun Datar" },
      { property: "og:description", content: "Jelajahi Dunia, Temukan Bentuknya!" },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Page,
});
function Page() {
  return <MapScreen />;
}
