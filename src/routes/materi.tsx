import { createFileRoute } from "@tanstack/react-router";
import { ExtraScreen } from "@/components/game/ExtraScreens";
export const Route = createFileRoute("/materi")({
  head: () => ({
    meta: [
      { title: "Materi Bangun Datar — Petualangan Bangun Datar" },
      {
        name: "description",
        content: "Materi Bangun Datar dalam game edukasi Petualangan Bangun Datar untuk anak SD.",
      },
      { property: "og:title", content: "Materi Bangun Datar — Petualangan Bangun Datar" },
      { property: "og:description", content: "Jelajahi Dunia, Temukan Bentuknya!" },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Page,
});
function Page() {
  return <ExtraScreen kind="materi" />;
}
