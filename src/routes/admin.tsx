import { createFileRoute } from "@tanstack/react-router";
import { AdminPage } from "@/components/seven/admin";
import { pageHead } from "@/lib/seven/data";
export const Route = createFileRoute("/admin")({
  head: () => ({
    ...pageHead("Administração", "Área restrita da Seven Tattoo."),
    meta: [
      ...pageHead("Administração", "Área restrita da Seven Tattoo.").meta,
      { name: "robots", content: "noindex,nofollow" },
    ],
  }),
  component: AdminPage,
});
