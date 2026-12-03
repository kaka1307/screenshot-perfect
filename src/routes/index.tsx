import { createFileRoute } from "@tanstack/react-router";
import { HomePage } from "@/components/seven/public-pages";
import { publicQuery, pageHead } from "@/lib/seven/data";
export const Route = createFileRoute("/")({
  head: () =>
    pageHead(
      "Seven Tattoo — Sua pele. Sem padrão.",
      "Tatuagem autoral, traços escuros e identidade própria. Conheça o Seven, explore os trabalhos e agende sua tatuagem.",
    ),
  loader: ({ context }) => context.queryClient.ensureQueryData(publicQuery),
  component: HomePage,
});
