import { createFileRoute } from "@tanstack/react-router";
import { StylesPage } from "@/components/seven/public-pages";
import { publicQuery, pageHead } from "@/lib/seven/data";
export const Route = createFileRoute("/estilos")({
  head: () => pageHead("Estilos de tatuagem", "Conheça as linguagens de tatuagem do Seven Tattoo."),
  loader: ({ context }) => context.queryClient.ensureQueryData(publicQuery),
  component: StylesPage,
});
