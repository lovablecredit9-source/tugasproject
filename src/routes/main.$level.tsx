import { createFileRoute } from "@tanstack/react-router";
import { PlayScreen } from "@/components/game/PlayScreen";
export const Route = createFileRoute("/main/$level")({
  head: ({ params }) => ({
    meta: [
      { title: `Level ${params.level} — Petualangan Bangun Datar` },
      { name: "description", content: `Mainkan Level ${params.level}: jawab soal bangun datar dan kumpulkan bintang.` },
      { property: "og:title", content: `Level ${params.level} — Petualangan Bangun Datar` },
      { property: "og:description", content: "Jawab soal bangun datar, raih bintang, dan buka level berikutnya." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Page,
});
function Page() {
  const { level } = Route.useParams();
  const n = Number(level);
  return <PlayScreen key={n} level={n} />;
}
