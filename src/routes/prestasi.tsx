import { createFileRoute } from "@tanstack/react-router";
import { ExtraScreen } from "@/components/game/ExtraScreens";
export const Route = createFileRoute("/prestasi")({
  head: () => ({
    meta: [
      { title: "Prestasi Petualangan — Petualangan Bangun Datar" },
      {
        name: "description",
        content: "Prestasi Petualangan dalam game edukasi Petualangan Bangun Datar untuk anak SD.",
      },
      { property: "og:title", content: "Prestasi Petualangan — Petualangan Bangun Datar" },
      { property: "og:description", content: "Jelajahi Dunia, Temukan Bentuknya!" },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Page,
});
function Page() {
  return <ExtraScreen kind="prestasi" />;
}
