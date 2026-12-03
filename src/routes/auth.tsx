import { createFileRoute, Link } from "@tanstack/react-router";
import { pageHead } from "@/lib/seven/data";
import { Button } from "@/components/ui/button";
export const Route = createFileRoute("/auth")({
  head: () => pageHead("Acesso", "Acesso autorizado à administração do Seven Tattoo."),
  component: Auth,
});
function Auth() {
  return (
    <div className="section-wrap">
      <h1>Acesso Seven Tattoo</h1>
      <p>Sua conta está conectada. A permissão administrativa será verificada ao continuar.</p>
      <Button asChild className="mt-6">
        <Link to="/admin">CONTINUAR PARA A ADMINISTRAÇÃO</Link>
      </Button>
    </div>
  );
}
