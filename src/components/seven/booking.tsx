import { useState } from "react";
import { Link } from "@tanstack/react-router";
import { useQuery, useSuspenseQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import {
  ArrowLeft,
  ArrowRight,
  Check,
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  MessageCircle,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { publicQuery } from "@/lib/seven/data";
import { getSlots, submitBooking, lookupBooking } from "@/lib/seven/api.functions";
import {
  bookingSchema,
  saoDate,
  displayDate,
  statuses,
  whatsappLink,
  type Receipt,
  type BookingInput,
} from "@/lib/seven/schema";
import { PageIntro } from "./shell";
const steps = ["Estilo", "Artista", "Data", "Horário", "Seus dados", "Sua ideia", "Revisão"];
export function ReceiptView({ receipt }: { receipt: Receipt }) {
  return (
    <div className="receipt">
      <span className="eyebrow">SUA SOLICITAÇÃO</span>
      <h2>{receipt.code}</h2>
      <span className={`status-badge status-${receipt.status}`}>{statuses[receipt.status]}</span>
      <dl>
        <div>
          <dt>Cliente</dt>
          <dd>{receipt.name}</dd>
        </div>
        <div>
          <dt>Estilo</dt>
          <dd>{receipt.style}</dd>
        </div>
        <div>
          <dt>Artista</dt>
          <dd>{receipt.artist}</dd>
        </div>
        <div>
          <dt>Atendimento solicitado</dt>
          <dd>{displayDate(receipt.starts_at)}</dd>
        </div>
      </dl>
      {receipt.status === "pendente" && (
        <p>
          A solicitação aguarda aprovação do estúdio. A reserva temporária é válida até{" "}
          {displayDate(receipt.hold_until)}. Guarde seu código para consultar o status.
        </p>
      )}
    </div>
  );
}
export function BookingPage({
  search,
}: {
  search: {
    estilo?: string;
    artista?: string;
    ideia?: string;
    tamanho?: string;
    regiao?: string;
    enquete?: string;
  };
}) {
  const { data } = useSuspenseQuery(publicQuery);
  const initialStyle = data.styles.find((s) => s.slug === search.estilo);
  const initialArtist = data.artists.find((a) => a.slug === search.artista);
  const [step, setStep] = useState(0);
  const [form, setForm] = useState({
    style_id: initialStyle?.id ?? "",
    artist_id: initialArtist?.id ?? "",
    starts_at: "",
    name: "",
    whatsapp: "",
    email: "",
    idea: search.ideia ?? "",
    size: search.tamanho ?? "",
    body_area: search.regiao ?? "",
    privacy_accepted: false,
    adult_confirmed: false,
  });
  const [month, setMonth] = useState(() => {
    const today = saoDate(new Date());
    return today.slice(0, 7) + "-01";
  });
  const [date, setDate] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [receipt, setReceipt] = useState<Receipt | null>(null);
  const submit = useServerFn(submitBooking);
  const fetchSlots = useServerFn(getSlots);
  const monthDate = new Date(month + "T12:00:00-03:00");
  const year = monthDate.getFullYear();
  const monthIndex = monthDate.getMonth();
  const days = new Date(year, monthIndex + 1, 0).getDate();
  const end = `${month.slice(0, 7)}-${String(days).padStart(2, "0")}`;
  const slots = useQuery({
    queryKey: ["slots", form.artist_id, month],
    queryFn: () => fetchSlots({ data: { artist: form.artist_id, from: month, to: end } }),
    enabled: !!form.artist_id,
  });
  const artists = data.artists.filter((a) => {
    const relations = data.relations.filter((r) => r.artist_id === a.id);
    return !relations.length || relations.some((r) => r.style_id === form.style_id);
  });
  function update(key: keyof typeof form, value: string | boolean) {
    setForm((f) => ({ ...f, [key]: value }));
    setError("");
  }
  function changeMonth(offset: number) {
    const d = new Date(year, monthIndex + offset, 1, 12);
    setMonth(`${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-01`);
  }
  function next() {
    const valid = [
      !!form.style_id,
      !!form.artist_id,
      !!date,
      !!form.starts_at,
      form.name.trim().length >= 2 &&
        /^\d{10,15}$/.test(form.whatsapp.replace(/\D/g, "")) &&
        /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email),
      form.idea.trim().length >= 5 && !!form.size && !!form.body_area,
      true,
    ];
    if (!valid[step]) {
      setError("Preencha os campos desta etapa para continuar.");
      return;
    }
    setError("");
    setStep((s) => s + 1);
  }
  async function send() {
    setBusy(true);
    setError("");
    try {
      let reference: BookingInput["reference"];
      if (file) {
        if (file.size > 5 * 1024 * 1024) throw new Error("A referência deve ter até 5 MB.");
        if (!["image/jpeg", "image/png", "image/webp"].includes(file.type))
          throw new Error("Envie JPG, PNG ou WebP.");
        const base64 = await new Promise<string>((resolve, reject) => {
          const reader = new FileReader();
          reader.onload = () => resolve(String(reader.result).split(",")[1] ?? "");
          reader.onerror = reject;
          reader.readAsDataURL(file);
        });
        reference = { base64, type: file.type as "image/jpeg" | "image/png" | "image/webp" };
      }
      let quiz_answers: Record<string, string> = {};
      if (search.enquete) {
        try {
          quiz_answers = JSON.parse(search.enquete) as Record<string, string>;
        } catch {
          quiz_answers = {};
        }
      }
      const parsed = bookingSchema.safeParse({
        ...form,
        whatsapp: form.whatsapp.replace(/\D/g, ""),
        quiz_answers,
        ...(reference ? { reference } : {}),
      });
      if (!parsed.success)
        throw new Error("Confira os dados e aceite a privacidade e a declaração de maioridade.");
      const result = await submit({ data: parsed.data });
      setReceipt(result);
      await slots.refetch();
    } catch (e) {
      const message = e instanceof Error ? e.message : "Não foi possível enviar.";
      setError(message);
      if (message.includes("horário") || message.includes("indisponível")) {
        setStep(2);
        update("starts_at", "");
        setDate("");
        await slots.refetch();
        setError(message);
      }
    } finally {
      setBusy(false);
    }
  }
  const style = data.styles.find((s) => s.id === form.style_id);
  const artist = data.artists.find((a) => a.id === form.artist_id);
  return (
    <div className="section-wrap booking-page">
      <PageIntro
        eyebrow="O PRIMEIRO TRAÇO COMEÇA AQUI"
        title="Vamos contar sua história."
        description="Escolha sua arte e solicite um horário. Cada ideia merece atenção."
      />
      {receipt ? (
        <>
          <ReceiptView receipt={receipt} />
          <Button asChild variant="outline">
            <Link to="/agendamento">
              CONSULTAR SOLICITAÇÃO <ArrowRight />
            </Link>
          </Button>
        </>
      ) : (
        <div className="booking-layout">
          <aside>
            <span className="eyebrow">SEU PRÓXIMO CAPÍTULO</span>
            <ol>
              {steps.map((label, i) => (
                <li
                  key={label}
                  className={i === step ? "current-step" : i < step ? "done-step" : ""}
                >
                  <span>{i < step ? <Check size={14} /> : String(i + 1).padStart(2, "0")}</span>
                  {label}
                </li>
              ))}
            </ol>
            <p>O atendimento será confirmado após a análise do estúdio.</p>
            <a
              href={whatsappLink(data.settings?.whatsapp ?? "5561984393142")}
              target="_blank"
              rel="noreferrer"
              className="text-link"
            >
              <MessageCircle size={17} /> FALAR COM O ESTÚDIO
            </a>
          </aside>
          <section className="booking-form">
            <div className="step-heading">
              <span className="eyebrow">ETAPA {step + 1} DE 7</span>
              <h2>
                {
                  [
                    "Qual é o seu estilo?",
                    "Quem vai criar sua arte?",
                    "Escolha o seu dia.",
                    "O seu horário.",
                    "Vamos nos conhecer.",
                    "Conte sua ideia.",
                    "Tudo pronto para o primeiro passo?",
                  ][step]
                }
              </h2>
            </div>
            <div className="step-content">
              {step === 0 && (
                <div className="choice-grid">
                  {data.styles.map((s) => (
                    <Button
                      key={s.id}
                      variant={form.style_id === s.id ? "default" : "outline"}
                      className="style-choice"
                      onClick={() => {
                        setForm((f) => ({ ...f, style_id: s.id, artist_id: "", starts_at: "" }));
                        setDate("");
                      }}
                    >
                      {s.name}
                      <ArrowRight size={16} />
                    </Button>
                  ))}
                </div>
              )}
              {step === 1 &&
                (artists.length ? (
                  <div className="choice-grid">
                    {artists.map((a) => (
                      <Button
                        key={a.id}
                        variant={form.artist_id === a.id ? "default" : "outline"}
                        className="style-choice"
                        onClick={() => {
                          update("artist_id", a.id);
                          update("starts_at", "");
                          setDate("");
                        }}
                      >
                        {a.name}
                        <ArrowRight size={16} />
                      </Button>
                    ))}
                  </div>
                ) : (
                  <div className="empty-state">
                    Não há artistas com agenda ativa neste momento. Converse com o estúdio pelo
                    WhatsApp.
                  </div>
                ))}
              {step === 2 && (
                <>
                  <div className="calendar-header">
                    <Button
                      variant="ghost"
                      size="icon"
                      aria-label="Mês anterior"
                      disabled={month <= saoDate(new Date()).slice(0, 7) + "-01"}
                      onClick={() => changeMonth(-1)}
                    >
                      <ChevronLeft />
                    </Button>
                    <h3>
                      {monthDate.toLocaleDateString("pt-BR", { month: "long", year: "numeric" })}
                    </h3>
                    <Button
                      variant="ghost"
                      size="icon"
                      aria-label="Próximo mês"
                      disabled={
                        new Date(year, monthIndex + 1, 1).getTime() >
                        Date.now() + (data.settings?.booking_horizon_days ?? 90) * 86400000
                      }
                      onClick={() => changeMonth(1)}
                    >
                      <ChevronRight />
                    </Button>
                  </div>
                  <div className="calendar-grid">
                    {["D", "S", "T", "Q", "Q", "S", "S"].map((d, i) => (
                      <span key={i}>{d}</span>
                    ))}
                    {Array.from({ length: monthDate.getDay() }, (_, i) => (
                      <span key={`empty-${i}`} />
                    ))}
                    {Array.from({ length: days }, (_, i) => {
                      const day = `${month.slice(0, 7)}-${String(i + 1).padStart(2, "0")}`;
                      const available = slots.data?.some((s) => saoDate(s.starts_at) === day);
                      return (
                        <Button
                          key={day}
                          variant={date === day ? "default" : "ghost"}
                          disabled={!available || slots.isFetching}
                          aria-label={day}
                          onClick={() => {
                            setDate(day);
                            update("starts_at", "");
                          }}
                        >
                          {i + 1}
                        </Button>
                      );
                    })}
                  </div>
                  <p className="field-help">
                    Horários de São Paulo. Dias sem disponibilidade ficam desabilitados.
                  </p>
                  {slots.isFetching && <p role="status">Consultando disponibilidade…</p>}
                  {slots.error && (
                    <p role="alert">
                      Não foi possível carregar a agenda.{" "}
                      <Button variant="link" onClick={() => slots.refetch()}>
                        Tentar novamente
                      </Button>
                    </p>
                  )}
                  {!slots.isFetching && slots.data?.length === 0 && (
                    <p>Não há horários disponíveis neste mês.</p>
                  )}
                </>
              )}
              {step === 3 && (
                <div className="choice-grid time-grid">
                  {slots.data
                    ?.filter((s) => saoDate(s.starts_at) === date)
                    .map((s) => (
                      <Button
                        key={s.starts_at}
                        variant={form.starts_at === s.starts_at ? "default" : "outline"}
                        onClick={() => update("starts_at", s.starts_at)}
                      >
                        <CalendarDays size={16} />
                        {new Date(s.starts_at).toLocaleTimeString("pt-BR", {
                          timeZone: "America/Sao_Paulo",
                          hour: "2-digit",
                          minute: "2-digit",
                        })}
                      </Button>
                    ))}
                </div>
              )}
              {step === 4 && (
                <div className="form-fields">
                  <label>
                    Nome completo
                    <input
                      autoComplete="name"
                      maxLength={120}
                      value={form.name}
                      onChange={(e) => update("name", e.target.value)}
                      required
                    />
                  </label>
                  <label>
                    WhatsApp
                    <input
                      type="tel"
                      autoComplete="tel"
                      maxLength={20}
                      placeholder="(61) 99999-9999"
                      value={form.whatsapp}
                      onChange={(e) => update("whatsapp", e.target.value)}
                      required
                    />
                  </label>
                  <label>
                    E-mail
                    <input
                      type="email"
                      autoComplete="email"
                      maxLength={254}
                      value={form.email}
                      onChange={(e) => update("email", e.target.value)}
                      required
                    />
                  </label>
                </div>
              )}
              {step === 5 && (
                <div className="form-fields">
                  <label>
                    Sua ideia
                    <textarea
                      rows={5}
                      maxLength={4000}
                      placeholder="O que você gostaria de transformar em arte?"
                      value={form.idea}
                      onChange={(e) => update("idea", e.target.value)}
                    />
                  </label>
                  <div className="field-pair">
                    <label>
                      Tamanho aproximado
                      <input
                        maxLength={100}
                        placeholder="Ex.: 10 cm"
                        value={form.size}
                        onChange={(e) => update("size", e.target.value)}
                      />
                    </label>
                    <label>
                      Região do corpo
                      <input
                        maxLength={100}
                        placeholder="Ex.: antebraço"
                        value={form.body_area}
                        onChange={(e) => update("body_area", e.target.value)}
                      />
                    </label>
                  </div>
                  <label>
                    Imagem de referência (opcional)
                    <input
                      type="file"
                      accept="image/jpeg,image/png,image/webp"
                      onChange={(e) => setFile(e.target.files?.[0] ?? null)}
                    />
                    <span className="field-help">JPG, PNG ou WebP · até 5 MB · acesso privado</span>
                  </label>
                </div>
              )}
              {step === 6 && (
                <>
                  <dl className="review-summary">
                    <div>
                      <dt>Estilo</dt>
                      <dd>{style?.name}</dd>
                    </div>
                    <div>
                      <dt>Artista</dt>
                      <dd>{artist?.name}</dd>
                    </div>
                    <div>
                      <dt>Data e horário</dt>
                      <dd>{form.starts_at && displayDate(form.starts_at)}</dd>
                    </div>
                    <div>
                      <dt>Nome</dt>
                      <dd>{form.name}</dd>
                    </div>
                    <div>
                      <dt>Contato</dt>
                      <dd>
                        {form.email}
                        <br />
                        {form.whatsapp}
                      </dd>
                    </div>
                    <div>
                      <dt>Sua ideia</dt>
                      <dd>{form.idea}</dd>
                    </div>
                    <div>
                      <dt>Tamanho e região</dt>
                      <dd>
                        {form.size} · {form.body_area}
                      </dd>
                    </div>
                    {file && (
                      <div>
                        <dt>Referência</dt>
                        <dd>{file.name}</dd>
                      </div>
                    )}
                  </dl>
                  <label className="checkbox-label">
                    <input
                      type="checkbox"
                      checked={form.privacy_accepted}
                      onChange={(e) => update("privacy_accepted", e.target.checked)}
                    />
                    <span>
                      Li e aceito a{" "}
                      <Link to="/privacidade" target="_blank">
                        política de privacidade
                      </Link>
                      .
                    </span>
                  </label>
                  <label className="checkbox-label">
                    <input
                      type="checkbox"
                      checked={form.adult_confirmed}
                      onChange={(e) => update("adult_confirmed", e.target.checked)}
                    />
                    <span>Confirmo que tenho 18 anos ou mais.</span>
                  </label>
                </>
              )}
            </div>
            {error && (
              <p className="form-error" role="alert">
                {error}
              </p>
            )}
            <div className="step-actions">
              {step > 0 ? (
                <Button
                  variant="ghost"
                  onClick={() => {
                    setStep((s) => s - 1);
                    setError("");
                  }}
                  disabled={busy}
                >
                  <ArrowLeft /> VOLTAR
                </Button>
              ) : (
                <span />
              )}
              {step < 6 ? (
                <Button onClick={next}>
                  CONTINUAR <ArrowRight />
                </Button>
              ) : (
                <Button
                  onClick={send}
                  disabled={busy || !form.privacy_accepted || !form.adult_confirmed}
                >
                  {busy ? "ENVIANDO…" : "ENVIAR SOLICITAÇÃO"} <ArrowRight />
                </Button>
              )}
            </div>
          </section>
        </div>
      )}
    </div>
  );
}
export function LookupPage() {
  const [code, setCode] = useState("");
  const [email, setEmail] = useState("");
  const [receipt, setReceipt] = useState<Receipt | null>(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const lookup = useServerFn(lookupBooking);
  return (
    <div className="section-wrap lookup-page">
      <PageIntro
        eyebrow="ACOMPANHE SEU PRÓXIMO CAPÍTULO"
        title="Seu agendamento."
        description="Informe o código e o e-mail utilizados na solicitação."
      />
      <form
        className="form-fields"
        onSubmit={async (e) => {
          e.preventDefault();
          setBusy(true);
          setError("");
          setReceipt(null);
          try {
            setReceipt(await lookup({ data: { code: code.toUpperCase(), email } }));
          } catch (e) {
            setError(e instanceof Error ? e.message : "Não foi possível consultar.");
          } finally {
            setBusy(false);
          }
        }}
      >
        <label>
          Código da solicitação
          <input
            placeholder="ST-XXXXXX"
            pattern="ST-[A-Za-z0-9]{6}"
            required
            value={code}
            onChange={(e) => setCode(e.target.value.toUpperCase())}
          />
        </label>
        <label>
          E-mail
          <input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} />
        </label>
        <Button disabled={busy} type="submit">
          {busy ? "CONSULTANDO…" : "CONSULTAR SOLICITAÇÃO"} <ArrowRight />
        </Button>
        {error && (
          <p role="alert" className="form-error">
            {error}
          </p>
        )}
      </form>
      {receipt && <ReceiptView receipt={receipt} />}
    </div>
  );
}
const quizQuestions = [
  {
    key: "personalidade",
    title: "Qual estilo combina com sua personalidade?",
    options: [
      "Marcante e intensa",
      "Delicada e sutil",
      "Clássica e atemporal",
      "Detalhista e expressiva",
    ],
  },
  { key: "tamanho", title: "Qual tamanho você imagina?", options: ["Pequena", "Média", "Grande"] },
  {
    key: "regiao",
    title: "Onde sua história vai ganhar forma?",
    options: ["Braço", "Costas", "Perna", "Peito", "Outra região"],
  },
  { key: "cor", title: "Como você vê sua arte?", options: ["Preto e cinza", "Colorida"] },
  { key: "experiencia", title: "Já possui tatuagens?", options: ["Sim", "Será minha primeira"] },
];
export function QuizPage() {
  const [step, setStep] = useState(0);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const q = quizQuestions[step];
  const recommendation =
    answers["cor"] === "Colorida"
      ? "old-school"
      : answers["personalidade"] === "Delicada e sutil"
        ? "fine-line"
        : answers["personalidade"] === "Detalhista e expressiva"
          ? "realismo"
          : "blackwork";
  const { data } = useSuspenseQuery(publicQuery);
  const style = data.styles.find((s) => s.slug === recommendation);
  return (
    <div className="section-wrap quiz-page">
      <PageIntro
        eyebrow="SUA PERSONALIDADE EM TRAÇOS"
        title="Qual tatuagem combina com você?"
        description="Uma inspiração para o próximo capítulo da sua história."
      />
      <section className="quiz-form">
        {q ? (
          <>
            <span className="eyebrow">{step + 1} / 5</span>
            <h2>{q.title}</h2>
            <div className="choice-grid">
              {q.options.map((option) => (
                <Button
                  key={option}
                  variant={answers[q.key] === option ? "default" : "outline"}
                  className="style-choice"
                  onClick={() => {
                    setAnswers((a) => ({ ...a, [q.key]: option }));
                    setStep((s) => s + 1);
                  }}
                >
                  {option}
                  <ArrowRight />
                </Button>
              ))}
            </div>
            {step > 0 && (
              <Button variant="ghost" onClick={() => setStep((s) => s - 1)}>
                <ArrowLeft /> VOLTAR
              </Button>
            )}
          </>
        ) : (
          <>
            <span className="eyebrow">SUA INSPIRAÇÃO</span>
            <h2>{style?.name}</h2>
            <p>{style?.description}</p>
            <p>Uma sugestão inicial. A composição final será pensada junto com o artista.</p>
            <Button asChild size="lg">
              <Link
                to="/agendar"
                search={{
                  estilo: recommendation,
                  tamanho: answers["tamanho"] ?? "",
                  regiao: answers["regiao"] ?? "",
                  ideia: `Inspiração da enquete: ${Object.values(answers).join(" · ")}`,
                  enquete: JSON.stringify(answers),
                }}
              >
                QUERO TRANSFORMAR ESSA IDEIA EM TATUAGEM <ArrowRight />
              </Link>
            </Button>
            <Button
              variant="ghost"
              onClick={() => {
                setStep(0);
                setAnswers({});
              }}
            >
              RECOMEÇAR
            </Button>
          </>
        )}
      </section>
    </div>
  );
}
