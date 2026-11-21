import { createFileRoute } from "@tanstack/react-router";
import { ExtraScreen } from "@/components/game/ExtraScreens";
export const Route = createFileRoute("/profil")({
  head: () => ({
    meta: [
      { title: "Profil dan Download Aplikasi — Petualangan Bangun Datar" },
      {
        name: "description",
        content:
          "Profil dan Download Aplikasi dalam game edukasi Petualangan Bangun Datar untuk anak SD.",
      },
      { property: "og:title", content: "Profil dan Download Aplikasi — Petualangan Bangun Datar" },
      { property: "og:description", content: "Jelajahi Dunia, Temukan Bentuknya!" },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Page,
});
function Page() {
  return <ExtraScreen kind="profil" />;
}
