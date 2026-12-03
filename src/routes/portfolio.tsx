import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod";
import { PortfolioPage } from "@/components/seven/public-pages";
import { publicQuery, pageHead } from "@/lib/seven/data";
export const Route = createFileRoute("/portfolio")({
  validateSearch: z.object({ estilo: z.string().optional() }),
  head: () => pageHead("Portfólio", "Tatuagens reais do Seven Tattoo. Arte que permanece."),
  loader: ({ context }) => context.queryClient.ensureQueryData(publicQuery),
  component: Page,
});
function Page() {
  const search = Route.useSearch();
  return <PortfolioPage initialStyle={search.estilo ?? ""} />;
}
