import { useState } from "react";
import { Link } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import {
  ArrowUpRight,
  ArrowDown,
  ChevronLeft,
  ChevronRight,
  X,
  Star,
  ShieldCheck,
  PencilRuler,
  Sparkles,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import { publicQuery } from "@/lib/seven/data";
import { whatsappLink } from "@/lib/seven/schema";
import { Photo, PageIntro, BookingCTA } from "./shell";
export function HomePage() {
  const { data } = useSuspenseQuery(publicQuery);
  const first = data.portfolio.slice(0, 3);
  return (
    <>
      <section className="home-hero">
        <div className="hero-media">
          {data.settings?.hero_image_url ? (
            <img
              src={data.settings.hero_image_url}
              alt="Borboleta em preto com traços ornamentais nas costas, trabalho do Seven"
              fetchPriority="high"
            />
          ) : (
            <Photo alt="Estúdio Seven Tattoo" />
          )}
        </div>
        <div className="hero-shade" />
        <div className="hero-content">
          <div className="hero-eyebrow">
            <span /> TATUAGEM AUTORAL / SEM MOLDE
          </div>
          <h1 className="urban-wordmark">SEVEN<span>✳</span></h1>
          <div className="hero-signature">TATTOO / ARTE FORA DO ÓBVIO</div>
          <h2 className="hero-statement">Sua pele.<br /><em>Sem padrão.</em></h2>
          <p>
            Preto na pele. Liberdade no traço.
            <br className="desktop-break" /> Uma tatuagem com a sua identidade e a assinatura do Seven.
          </p>
          <div className="hero-actions">
            <Button asChild size="lg">
              <Link to="/agendar">
                AGENDAR COM O SEVEN <ArrowUpRight />
              </Link>
            </Button>
            <Button asChild variant="outline" size="lg">
              <Link to="/portfolio">
                EXPLORAR PORTFÓLIO <ArrowUpRight />
              </Link>
            </Button>
          </div>
        </div>
        <div className="hero-bottom">
          <span>INDEPENDENTE NA ARTE. PERMANENTE NA PELE.</span>
          <a href="#studio" aria-label="Conhecer o estúdio">
            <ArrowDown size={18} />
          </a>
          <span>SEVEN / TATTOO ARTIST</span>
        </div>
      </section>
      <div className="manifesto-strip">
        <span>SEM MOLDE</span>
        <span className="strip-star">✳</span>
        <span>SEM CÓPIA</span>
        <span className="strip-star">✳</span>
        <span>SÓ IDENTIDADE</span>
        <span className="strip-star">✳</span>
        <span>SEVEN TATTOO</span>
      </div>
      <section className="studio-section section-wrap" id="studio">
        <div>
          <span className="eyebrow">01 / O UNIVERSO DO SEVEN</span>
          <h2>
            Não é sobre caber.
            <br />
            <em>É sobre ser.</em>
          </h2>
          <p>
            Uma tatuagem começa no que te move. Nas referências que você carrega, na sua
            história e no que você não precisa explicar para ninguém.
          </p>
          <p>
            Com o Seven, essa ideia encontra um traço próprio. Composições escuras, movimento
            e contraste — sem deixar de lado o cuidado com cada detalhe.
          </p>
          <Link to="/sobre" className="text-link">
            CONHEÇA O SEVEN <ArrowUpRight />
          </Link>
        </div>
        <div className="studio-image">
          <Photo
            src={data.settings?.about_image_url ?? null}
            alt="Arte realizada no estúdio Seven Tattoo"
          />
          <span className="image-caption">CADA TRAÇO TEM UMA INTENÇÃO.</span>
        </div>
      </section>
      <section className="section-wrap styles-preview">
        <div className="section-heading">
          <div>
            <span className="eyebrow">02 / ESTILOS</span>
            <h2>
              Uma arte.
              <br />
              <em>Infinitas possibilidades.</em>
            </h2>
          </div>
          <Link to="/estilos" className="text-link">
            TODOS OS ESTILOS <ArrowUpRight />
          </Link>
        </div>
        <div className="style-list">
          {data.styles
            .filter((s) =>
              ["blackwork", "fine-line", "realismo", "black-and-grey"].includes(s.slug),
            )
            .map((s, i) => (
              <Link to="/estilos/$slug" params={{ slug: s.slug }} className="style-row" key={s.id}>
                <span className="style-number">0{i + 1}</span>
                <h3>{s.name}</h3>
                <p>{s.description}</p>
                <ArrowUpRight />
              </Link>
            ))}
        </div>
      </section>
      <section className="section-wrap portfolio-preview">
        <div className="section-heading">
          <div>
            <span className="eyebrow">03 / PORTFÓLIO</span>
            <h2>
              Direto da pele.
              <br />
              <em>Sem filtro de estilo.</em>
            </h2>
          </div>
          <Link to="/portfolio" className="text-link">
            EXPLORAR TRABALHOS <ArrowUpRight />
          </Link>
        </div>
        <div className="preview-grid">
          {first.length ? (
            first.map((p, i) => (
              <Link to="/portfolio" className={`preview-item preview-${i}`} key={p.id}>
                <Photo src={p.image_url} alt={p.alt} />
                <div>
                  <span>
                    {data.styles.find((s) => s.id === p.style_id)?.name ?? "ARTE AUTORAL"}
                  </span>
                  <ArrowUpRight />
                </div>
              </Link>
            ))
          ) : (
            <Photo alt="Portfólio Seven Tattoo" />
          )}
        </div>
      </section>
      <section className="artist-band section-wrap">
        <span className="eyebrow">04 / QUEM ASSINA</span>
        <h2>
          O traço tem nome.<br /><em>Seven.</em>
        </h2>
        <p>Uma visão própria. Uma criação que começa com você.</p>
        <Button asChild variant="outline" size="lg">
          <Link to="/artistas">
            CONHECER O SEVEN <ArrowUpRight />
          </Link>
        </Button>
      </section>
      <section className="quiz-band section-wrap">
        <Sparkles />
        <div>
          <span className="eyebrow">ENCONTRE SUA EXPRESSÃO</span>
          <h2>
            Qual tatuagem
            <br />
            combina <em>com você?</em>
          </h2>
        </div>
        <Link to="/enquete" className="text-link">
          DESCOBRIR MEU ESTILO <ArrowUpRight />
        </Link>
      </section>
      {data.reviews.length > 0 && (
        <section className="section-wrap">
          <span className="eyebrow">05 / EXPERIÊNCIAS</span>
          <h2>O que fica, além da arte.</h2>
          <div className="reviews-grid">
            {data.reviews.slice(0, 3).map((r) => (
              <article key={r.id}>
                <div className="review-stars">
                  {Array.from({ length: r.rating }, (_, i) => (
                    <Star key={i} size={15} />
                  ))}
                </div>
                <blockquote>{r.body}</blockquote>
                <span>{r.name}</span>
              </article>
            ))}
          </div>
          <Link to="/avaliacoes" className="text-link">
            TODAS AS AVALIAÇÕES <ArrowUpRight />
          </Link>
        </section>
      )}
      <BookingCTA />
    </>
  );
}
export function AboutPage() {
  const { data } = useSuspenseQuery(publicQuery);
  return (
    <>
      <div className="section-wrap">
        <PageIntro
          eyebrow="O UNIVERSO DO SEVEN"
          title="Fora do óbvio. Dentro da pele."
          description="Um olhar independente. Arte que não precisa se encaixar."
        />
        <div className="about-grid">
          <Photo
            src={data.settings?.about_image_url ?? null}
            alt="Composição escura em preto realizada pelo Seven"
          />
          <div>
            <h2>
              Cada detalhe
              <br />
              tem <em>significado.</em>
            </h2>
            <p>
              O Seven Tattoo é um espaço de expressão. Ouvimos suas ideias, respeitamos sua
              individualidade e trabalhamos cada composição com criatividade e atenção.
            </p>
            <p>
              Do desenho à execução, nosso compromisso é unir técnica, higiene e cuidado. Uma
              experiência profissional, pensada para que você se sinta à vontade em cada etapa.
            </p>
            <div className="values-list">
              <span>
                <PencilRuler /> Criação com personalidade
              </span>
              <span>
                <ShieldCheck /> Higiene e cuidado
              </span>
              <span>
                <Sparkles /> Atenção em cada traço
              </span>
            </div>
            <Button asChild variant="outline">
              <Link to="/agendar">
                VAMOS CRIAR SUA TATUAGEM <ArrowUpRight />
              </Link>
            </Button>
          </div>
        </div>
      </div>
      <BookingCTA />
    </>
  );
}
export function StylesPage({ slug }: { slug?: string }) {
  const { data } = useSuspenseQuery(publicQuery);
  const style = data.styles.find((s) => s.slug === slug);
  if (slug && !style)
    return (
      <div className="section-wrap">
        <PageIntro eyebrow="ESTILOS" title="Estilo não encontrado" />
        <Link to="/estilos" className="text-link">
          VER ESTILOS <ArrowUpRight />
        </Link>
      </div>
    );
  if (style)
    return (
      <>
        <div className="section-wrap">
          <PageIntro
            eyebrow="SEU ESTILO. SUA EXPRESSÃO."
            title={style.name}
            description={style.description}
          />
          <Photo
            src={style.image_url}
            alt={style.alt || `Tatuagem no estilo ${style.name}`}
            className="style-cover"
          />
          <div className="detail-actions">
            <Button asChild size="lg">
              <Link to="/agendar" search={{ estilo: style.slug }}>
                AGENDAR NESTE ESTILO <ArrowUpRight />
              </Link>
            </Button>
            <Link to="/portfolio" search={{ estilo: style.slug }} className="text-link">
              VER TRABALHOS <ArrowUpRight />
            </Link>
          </div>
        </div>
        <BookingCTA />
      </>
    );
  return (
    <div className="section-wrap">
      <PageIntro
        eyebrow="LINGUAGENS DA ARTE"
        title="Seu estilo. Sua identidade."
        description="Do traço mais delicado à composição mais marcante. Encontre a linguagem que traduz você."
      />
      <div className="styles-grid">
        {data.styles.map((s, i) => (
          <Link to="/estilos/$slug" params={{ slug: s.slug }} className="style-card" key={s.id}>
            <Photo src={s.image_url} alt={s.alt || `Estilo ${s.name}`} />
            <div>
              <span className="eyebrow">0{i + 1}</span>
              <h2>
                {s.name}
                <ArrowUpRight size={22} />
              </h2>
              <p>{s.description}</p>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
export function PortfolioPage({
  initialStyle = "",
  artistId,
}: {
  initialStyle?: string;
  artistId?: string;
}) {
  const { data } = useSuspenseQuery(publicQuery);
  const [filter, setFilter] = useState(initialStyle);
  const [index, setIndex] = useState<number | null>(null);
  const items = data.portfolio.filter(
    (p) =>
      (!filter || data.styles.find((s) => s.id === p.style_id)?.slug === filter) &&
      (!artistId || p.artist_id === artistId),
  );
  const current = index === null ? null : items[index];
  return (
    <div className="section-wrap">
      <PageIntro
        eyebrow="TRABALHOS SEVEN"
        title="O traço. A pele. O Seven."
        description="Cada pele, uma composição. Cada tatuagem, uma história única."
      />
      <div className="filter-bar" aria-label="Filtrar por estilo">
        <Button variant={filter ? "ghost" : "default"} onClick={() => setFilter("")}>
          TODOS
        </Button>
        {data.styles.map((s) => (
          <Button
            key={s.id}
            variant={filter === s.slug ? "default" : "ghost"}
            onClick={() => setFilter(s.slug)}
          >
            {s.name}
          </Button>
        ))}
      </div>
      {items.length ? (
        <div className="portfolio-grid">
          {items.map((p, i) => (
            <Button
              key={p.id}
              variant="ghost"
              className="gallery-item"
              onClick={() => setIndex(i)}
              aria-label={`Ampliar: ${p.alt}`}
            >
              <Photo src={p.image_url} alt={p.alt} />
              <span>
                {p.title || data.styles.find((s) => s.id === p.style_id)?.name || "ARTE AUTORAL"}
                <ArrowUpRight size={18} />
              </span>
            </Button>
          ))}
        </div>
      ) : (
        <div className="empty-state">Nenhum trabalho publicado neste estilo.</div>
      )}
      <Dialog
        open={index !== null}
        onOpenChange={(v) => {
          if (!v) setIndex(null);
        }}
      >
        <DialogContent className="lightbox">
          <DialogTitle className="sr-only">{current?.title || "Tatuagem Seven Tattoo"}</DialogTitle>
          {current && (
            <>
              <img src={current.image_url} alt={current.alt} />
              <p>{current.alt}</p>
              <div className="lightbox-controls">
                <Button
                  variant="outline"
                  size="icon"
                  aria-label="Foto anterior"
                  onClick={() => setIndex(((index ?? 0) - 1 + items.length) % items.length)}
                >
                  <ChevronLeft />
                </Button>
                <span>
                  {(index ?? 0) + 1} / {items.length}
                </span>
                <Button
                  variant="outline"
                  size="icon"
                  aria-label="Próxima foto"
                  onClick={() => setIndex(((index ?? 0) + 1) % items.length)}
                >
                  <ChevronRight />
                </Button>
                <Button
                  variant="ghost"
                  size="icon"
                  aria-label="Fechar fotografia"
                  onClick={() => setIndex(null)}
                >
                  <X />
                </Button>
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
export function ArtistsPage({ slug }: { slug?: string }) {
  const { data } = useSuspenseQuery(publicQuery);
  const artist = data.artists.find((a) => a.slug === slug);
  if (artist)
    return (
      <>
        <div className="section-wrap">
          <PageIntro eyebrow="ARTISTA SEVEN" title={artist.name} description={artist.bio} />
          <Photo src={artist.image_url} alt={`Detalhe de tatuagem de ${artist.name}`} className="artist-cover" />
          <span className="image-caption">A ASSINATURA DO SEVEN, NA PELE.</span>
          <div className="detail-actions">
            <Button asChild size="lg">
              <Link to="/agendar" search={{ artista: artist.slug }}>
                AGENDAR COM O {artist.name.toUpperCase()} <ArrowUpRight />
              </Link>
            </Button>
          </div>
        </div>
        <PortfolioPage artistId={artist.id} />
      </>
    );
  return (
    <div className="section-wrap">
      <PageIntro
        eyebrow="QUEM DÁ VIDA À ARTE"
        title={slug ? "Artista não encontrado." : "O Seven. Uma visão própria."}
        description="Personalidade, técnica e criação em cada traço."
      />
      {data.artists.length ? (
        <div className="styles-grid">
          {data.artists.map((a) => (
            <Link to="/artistas/$slug" params={{ slug: a.slug }} className="style-card" key={a.id}>
              <Photo src={a.image_url} alt={`Detalhe de tatuagem de ${a.name}`} />
              <h2>
                {a.name}
                <ArrowUpRight />
              </h2>
              <p>{a.bio}</p>
              <span className="eyebrow">
                {data.relations
                  .filter((r) => r.artist_id === a.id)
                  .map((r) => data.styles.find((s) => s.id === r.style_id)?.name)
                  .join(" · ")}
              </span>
            </Link>
          ))}
        </div>
      ) : (
        <div className="empty-state">
          <p>A apresentação dos nossos artistas está sendo preparada.</p>
          <a
            href={whatsappLink(data.settings?.whatsapp ?? "5561984393142")}
            className="text-link"
            target="_blank"
            rel="noreferrer"
          >
            CONVERSE COM O ESTÚDIO <ArrowUpRight />
          </a>
        </div>
      )}
    </div>
  );
}
export function ReviewsPage() {
  const { data } = useSuspenseQuery(publicQuery);
  return (
    <div className="section-wrap">
      <PageIntro
        eyebrow="EXPERIÊNCIAS REAIS"
        title="Histórias além da pele."
        description="Avaliações de quem viveu a experiência Seven Tattoo."
      />
      {data.reviews.length ? (
        <div className="reviews-grid">
          {data.reviews.map((r) => (
            <article key={r.id}>
              <div className="review-stars">
                {Array.from({ length: r.rating }, (_, i) => (
                  <Star key={i} size={16} />
                ))}
              </div>
              <blockquote>{r.body}</blockquote>
              <span>{r.name}</span>
            </article>
          ))}
        </div>
      ) : (
        <div className="empty-state">
          As avaliações serão exibidas após a publicação pelo estúdio.
        </div>
      )}
    </div>
  );
}
export function PrivacyPage() {
  const { data } = useSuspenseQuery(publicQuery);
  return (
    <div className="section-wrap privacy-page">
      <PageIntro
        eyebrow="TRANSPARÊNCIA E CUIDADO"
        title="Política de privacidade"
        description="Sua história merece respeito. Seus dados também."
      />
      <h2>O que coletamos</h2>
      <p>
        Ao solicitar uma tatuagem, coletamos nome, WhatsApp, e-mail, estilo, artista, data e
        horário, descrição, tamanho e região do corpo. Você pode enviar uma imagem de referência e
        respostas da enquete. Registramos os aceites da política e da declaração de maioridade.
      </p>
      <h2>Por que e como utilizamos</h2>
      <p>
        Utilizamos essas informações para analisar sua ideia, organizar a agenda, entrar em contato
        e prestar o atendimento solicitado. A solicitação inicial não equivale à confirmação de
        atendimento. Não utilizamos suas referências como portfólio público.
      </p>
      <h2>Armazenamento e acesso</h2>
      <p>
        Os dados são armazenados no Lovable Cloud, com acesso administrativo restrito. Imagens de
        referência são privadas. A consulta de solicitação exige código e e-mail. Controles de
        segurança limitam tentativas de consulta e protegem horários contra reservas duplicadas.
      </p>
      <h2>Seus direitos</h2>
      <p>
        Você pode pedir confirmação de tratamento, acesso, correção, informações sobre
        compartilhamento, revogação de consentimento e exclusão, respeitadas obrigações legais de
        conservação. Entre em contato com o estúdio para exercer seus direitos e confirmar sua
        identidade.
      </p>
      <h2>Contato e informações do controlador</h2>
      <p>
        O canal de contato do Seven Tattoo é o WhatsApp oficial. Dados jurídicos e endereço do
        controlador serão acrescentados pelo estúdio antes da divulgação definitiva desta política.
      </p>
      <a
        className="text-link"
        href={whatsappLink(
          data.settings?.whatsapp ?? "5561984393142",
          "Olá! Gostaria de falar sobre meus dados pessoais e a política de privacidade.",
        )}
        target="_blank"
        rel="noreferrer"
      >
        SOLICITAR INFORMAÇÕES <ArrowUpRight />
      </a>
    </div>
  );
}
