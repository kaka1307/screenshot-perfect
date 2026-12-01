import { createFileRoute, notFound } from "@tanstack/react-router";
import { ArtistsPage } from "@/components/seven/public-pages";
import { publicQuery, pageHead } from "@/lib/seven/data";
export const Route = createFileRoute("/artistas_/$slug")({
  loader: async ({ context, params }) => {
    const data = await context.queryClient.ensureQueryData(publicQuery);
    const item = data.artists.find((s) => s.slug === params.slug);
    if (!item) throw notFound();
    return item;
  },
  head: ({ loaderData }) =>
    pageHead(
      loaderData?.name ?? "Artista indisponível",
      loaderData?.bio ?? "Seven Tattoo — arte e identidade.",
    ),
  component: Page,
});
function Page() {
  const { slug } = Route.useParams();
  return <ArtistsPage slug={slug} />;
}
