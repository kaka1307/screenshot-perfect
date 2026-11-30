import { createFileRoute } from "@tanstack/react-router";
import { HomePage } from "@/components/seven/public-pages";
import { publicQuery, pageHead } from "@/lib/seven/data";
export const Route = createFileRoute("/")({
  head: () =>
    pageHead(
      "Seven Tattoo — Sua pele. Sua história. Nossa arte.",
      "Transformamos ideias em arte permanente, com técnica, personalidade e precisão. Conheça a Seven Tattoo e solicite sua tatuagem.",
    ),
  loader: ({ context }) => context.queryClient.ensureQueryData(publicQuery),
  component: HomePage,
});
