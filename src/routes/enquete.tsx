import { createFileRoute } from "@tanstack/react-router";
import { QuizPage } from "@/components/seven/booking";
import { publicQuery, pageHead } from "@/lib/seven/data";
export const Route = createFileRoute("/enquete")({
  head: () =>
    pageHead(
      "Descubra seu estilo",
      "Qual tatuagem combina com você? Encontre sua inspiração na Seven Tattoo.",
    ),
  loader: ({ context }) => context.queryClient.ensureQueryData(publicQuery),
  component: QuizPage,
});
