import { createFileRoute, notFound } from "@tanstack/react-router";
import { StylesPage } from "@/components/seven/public-pages";
import { publicQuery, pageHead } from "@/lib/seven/data";
export const Route = createFileRoute("/estilos_/$slug")({
  loader: async ({ context, params }) => {
    const data = await context.queryClient.ensureQueryData(publicQuery);
    const item = data.styles.find((s) => s.slug === params.slug);
    if (!item) throw notFound();
    return item;
  },
  head: ({ loaderData }) =>
    pageHead(
      loaderData?.name ?? "Estilo indisponível",
      loaderData?.description ?? "Seven Tattoo — arte e identidade.",
    ),
  component: Page,
});
function Page() {
  const { slug } = Route.useParams();
  return <StylesPage slug={slug} />;
}
