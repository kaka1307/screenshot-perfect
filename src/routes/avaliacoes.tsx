import { createFileRoute } from "@tanstack/react-router";
import { ReviewsPage } from "@/components/seven/public-pages";
import { publicQuery, pageHead } from "@/lib/seven/data";
export const Route = createFileRoute("/avaliacoes")({
  head: () => pageHead("Avaliações", "Experiências reais de clientes do Seven Tattoo."),
  loader: ({ context }) => context.queryClient.ensureQueryData(publicQuery),
  component: ReviewsPage,
});
