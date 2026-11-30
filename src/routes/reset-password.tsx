import { createFileRoute } from "@tanstack/react-router";
import { ResetPasswordPage } from "@/components/seven/admin";
import { pageHead } from "@/lib/seven/data";
export const Route = createFileRoute("/reset-password")({
  head: () => pageHead("Redefinir senha", "Recuperação segura de acesso à Seven Tattoo."),
  component: ResetPasswordPage,
});
