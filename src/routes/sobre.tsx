import { createFileRoute } from "@tanstack/react-router";
import { AboutPage } from "@/components/seven/public-pages";
import { publicQuery, pageHead } from "@/lib/seven/data";
export const Route = createFileRoute("/sobre")({
  head: () =>
    pageHead("O estúdio", "Arte, cuidado e identidade. Conheça a essência da Seven Tattoo."),
  loader: ({ context }) => context.queryClient.ensureQueryData(publicQuery),
  component: AboutPage,
});
