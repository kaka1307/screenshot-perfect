import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod";
import { BookingPage } from "@/components/seven/booking";
import { publicQuery, pageHead } from "@/lib/seven/data";
export const Route = createFileRoute("/agendar")({
  validateSearch: z.object({
    estilo: z.string().optional(),
    artista: z.string().optional(),
    ideia: z.string().max(4000).optional(),
    tamanho: z.string().optional(),
    regiao: z.string().optional(),
    enquete: z.string().max(4000).optional(),
  }),
  head: () =>
    pageHead(
      "Agendar sua tatuagem",
      "Solicite um horário com o Seven Tattoo. Sua pele, sua história, nossa arte.",
    ),
  loader: ({ context }) => context.queryClient.ensureQueryData(publicQuery),
  component: Page,
});
function Page() {
  return <BookingPage search={Route.useSearch()} />;
}
