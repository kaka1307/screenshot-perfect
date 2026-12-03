import { createFileRoute } from "@tanstack/react-router";
import { ArtistsPage } from "@/components/seven/public-pages";
import { publicQuery, pageHead } from "@/lib/seven/data";
export const Route = createFileRoute("/artistas")({
  head: () => pageHead("Artistas", "Conheça os artistas e as especialidades do Seven Tattoo."),
  loader: ({ context }) => context.queryClient.ensureQueryData(publicQuery),
  component: ArtistsPage,
});
