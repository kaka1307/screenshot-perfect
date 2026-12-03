import { useState, type ReactNode } from "react";
import { Link, useRouterState } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { ArrowUpRight, Menu, X, MessageCircle, Instagram } from "lucide-react";
import { Button } from "@/components/ui/button";
import { publicQuery } from "@/lib/seven/data";
import { whatsappLink } from "@/lib/seven/schema";
const nav = [
  ["/sobre", "O UNIVERSO"],
  ["/estilos", "ESTILOS"],
  ["/portfolio", "PORTFÓLIO"],
  ["/artistas", "O SEVEN"],
  ["/enquete", "DESCUBRA SEU ESTILO"],
] as const;
export function Brand() {
  return (
    <span className="brand">
      <span className="brand-name">
        SEVEN<span className="brand-star">✳</span>
      </span>
      <span className="brand-sub">T A T T O O</span>
    </span>
  );
}
export function SiteShell({ children }: { children: ReactNode }) {
  const [open, setOpen] = useState(false);
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const { data } = useQuery(publicQuery);
  const settings = data?.settings;
  const wa = whatsappLink(settings?.whatsapp ?? "5561984393142");
  return (
    <>
      <header className="site-header">
        <Link to="/" aria-label="Seven Tattoo — início" onClick={() => setOpen(false)}>
          <Brand />
        </Link>
        <nav className="desktop-nav" aria-label="Navegação principal">
          {nav.map(([to, label]) => (
            <Link key={to} to={to} className={pathname.startsWith(to) ? "nav-active" : ""}>
              {label}
            </Link>
          ))}
        </nav>
        <Button asChild variant="outline" className="header-book">
          <Link to="/agendar">
            AGENDAR <ArrowUpRight />
          </Link>
        </Button>
        <Button
          variant="ghost"
          size="icon"
          className="mobile-toggle"
          aria-label={open ? "Fechar menu" : "Abrir menu"}
          aria-expanded={open}
          onClick={() => setOpen(!open)}
        >
          {open ? <X /> : <Menu />}
        </Button>
      </header>
      {open && (
        <nav className="mobile-nav" aria-label="Menu celular">
          {nav.map(([to, label]) => (
            <Link key={to} to={to} onClick={() => setOpen(false)}>
              {label}
              <ArrowUpRight />
            </Link>
          ))}
          <Link to="/agendar" onClick={() => setOpen(false)}>
            AGENDAR MINHA TATUAGEM
            <ArrowUpRight />
          </Link>
        </nav>
      )}
      <main>{children}</main>
      <footer className="site-footer">
        <div className="footer-top">
          <Link to="/">
            <Brand />
          </Link>
          <p>
            Fora do óbvio.
            <br />
            <em>Dentro da pele.</em>
          </p>
          <a href={wa} target="_blank" rel="noreferrer" className="text-link">
            VAMOS CONVERSAR <ArrowUpRight />
          </a>
        </div>
        <div className="footer-bottom">
          <span>© {new Date().getFullYear()} SEVEN TATTOO</span>
          <div>
            <Link to="/agendamento">Consultar agendamento</Link>
            <Link to="/avaliacoes">Avaliações</Link>
            <Link to="/privacidade">Privacidade</Link>
            <Link to="/admin">Área administrativa</Link>
            {settings?.instagram && (
              <a
                href={`https://instagram.com/${settings.instagram.replace(/^@/, "")}`}
                target="_blank"
                rel="noreferrer"
                aria-label="Instagram"
              >
                <Instagram size={16} />
              </a>
            )}
          </div>
        </div>
      </footer>
      <a
        className="whatsapp-float"
        href={wa}
        target="_blank"
        rel="noreferrer"
        aria-label="Conversar com Seven Tattoo no WhatsApp"
      >
        <MessageCircle size={24} />
      </a>
    </>
  );
}
export function Photo({
  src,
  alt,
  className = "",
}: {
  src?: string | null;
  alt: string;
  className?: string;
}) {
  return src ? (
    <img className={`editorial-photo ${className}`} src={src} alt={alt} loading="lazy" />
  ) : (
    <div className={`photo-placeholder ${className}`}>
      <span className="placeholder-monogram">S7</span>
      <span>Fotografia a ser adicionada</span>
    </div>
  );
}
export function PageIntro({
  eyebrow,
  title,
  description,
}: {
  eyebrow: string;
  title: string;
  description?: string;
}) {
  return (
    <div className="page-intro">
      <span className="eyebrow">{eyebrow}</span>
      <h1>{title}</h1>
      {description && <p>{description}</p>}
    </div>
  );
}
export function BookingCTA() {
  return (
    <section className="booking-cta">
      <span className="eyebrow">O PRÓXIMO CAPÍTULO É SEU</span>
      <h2>
        Algumas histórias
        <br />
        merecem ficar <em>na pele.</em>
      </h2>
      <Button asChild size="lg">
        <Link to="/agendar">
          AGENDAR MINHA TATUAGEM <ArrowUpRight />
        </Link>
      </Button>
    </section>
  );
}
