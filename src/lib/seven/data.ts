import { queryOptions } from "@tanstack/react-query";
import { getPublicData } from "./api.functions";
export const publicQuery = queryOptions({
  queryKey: ["seven-public"],
  queryFn: () => getPublicData(),
  staleTime: 60_000,
});
export const pageHead = (title: string, description: string) => ({
  meta: [
    { title: `${title} | SEVEN TATTOO` },
    { name: "description", content: description },
    { property: "og:title", content: `${title} | SEVEN TATTOO` },
    { property: "og:description", content: description },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary_large_image" },
  ],
});
