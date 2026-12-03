import { createFileRoute } from "@tanstack/react-router";
import { LookupPage } from "@/components/seven/booking";
import { pageHead } from "@/lib/seven/data";
export const Route = createFileRoute("/agendamento")({
  head: () =>
    pageHead(
      "Consultar agendamento",
      "Consulte sua solicitação no Seven Tattoo com seu código e e-mail.",
    ),
  component: LookupPage,
});
