import { createFileRoute } from "@tanstack/react-router";
import { PrivacyPage } from "@/components/seven/public-pages";
import { publicQuery, pageHead } from "@/lib/seven/data";
export const Route = createFileRoute("/privacidade")({
  head: () =>
    pageHead(
      "Política de privacidade",
      "Informações sobre o tratamento de dados pessoais no Seven Tattoo.",
    ),
  loader: ({ context }) => context.queryClient.ensureQueryData(publicQuery),
  component: PrivacyPage,
});
