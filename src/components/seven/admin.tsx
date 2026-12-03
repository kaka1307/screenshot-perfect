import { useEffect, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { Link } from "@tanstack/react-router";
import {
  Plus,
  Trash2,
  Pencil,
  ArrowUpRight,
  LogOut,
  Check,
  X,
  CalendarDays,
  Save,
} from "lucide-react";
import { LovableMark } from "@lovable.dev/cloud-auth-js/react";
import { lovable } from "@/integrations/lovable/index";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import {
  getAdminData,
  saveAdminItem,
  removeAdminItem,
  updateBooking,
  getBookingDetails,
  saveArtistStyles,
  signAdminPhoto,
} from "@/lib/seven/admin.functions";
import { getSlots } from "@/lib/seven/api.functions";
import { displayDate, statuses, whatsappLink, saoDate } from "@/lib/seven/schema";
import { PageIntro } from "./shell";
type AdminData = Awaited<ReturnType<typeof getAdminData>>;
type Booking = AdminData["bookings"][number];
type Editor = {
  table:
    | "artists"
    | "availability_rules"
    | "availability_blocks"
    | "portfolio_items"
    | "reviews"
    | "site_settings"
    | "tattoo_styles";
  id?: string;
  values: Record<string, string | number | boolean | null>;
};
const weekdays = ["Domingo", "Segunda", "Terça", "Quarta", "Quinta", "Sexta", "Sábado"];
const tabs = [
  "Visão geral",
  "Agendamentos",
  "Disponibilidade e bloqueios",
  "Artistas",
  "Portfólio",
  "Avaliações",
  "Configurações",
  "Estilos",
];
const defaults: Record<Editor["table"], Editor["values"]> = {
  artists: { name: "", slug: "", bio: "", active: false, image_url: null },
  availability_rules: {
    artist_id: "",
    weekday: 1,
    start_time: "09:00",
    end_time: "18:00",
    interval_minutes: 60,
  },
  availability_blocks: { artist_id: null, starts_at: "", ends_at: "", reason: "" },
  portfolio_items: {
    title: "",
    artist_id: null,
    style_id: null,
    image_url: "",
    alt: "",
    published: false,
  },
  reviews: { name: "", body: "", rating: 5, published: false },
  site_settings: {
    studio_name: "",
    description: "",
    whatsapp: "",
    address: "",
    instagram: "",
    minimum_notice_hours: 24,
    booking_horizon_days: 90,
    auto_confirm: false,
    pending_hold_hours: 48,
    hero_image_url: null,
    about_image_url: null,
  },
  tattoo_styles: { name: "", description: "", image_url: null, alt: "" },
};
const labels: Record<string, string> = {
  name: "Nome",
  slug: "Endereço da página",
  bio: "Biografia",
  active: "Artista ativo",
  image_url: "Fotografia",
  artist_id: "Artista",
  weekday: "Dia da semana",
  start_time: "Início do atendimento",
  end_time: "Fim do atendimento",
  interval_minutes: "Duração do intervalo (minutos)",
  starts_at: "Início do bloqueio",
  ends_at: "Fim do bloqueio",
  reason: "Motivo",
  title: "Título",
  style_id: "Estilo",
  alt: "Texto alternativo da fotografia",
  published: "Publicar",
  body: "Avaliação",
  rating: "Nota (1 a 5)",
  studio_name: "Nome do estúdio",
  description: "Descrição",
  whatsapp: "WhatsApp internacional",
  address: "Endereço",
  instagram: "Instagram (usuário)",
  minimum_notice_hours: "Antecedência mínima (horas)",
  booking_horizon_days: "Horizonte da agenda (dias)",
  auto_confirm: "Confirmar automaticamente",
  pending_hold_hours: "Reserva temporária (horas)",
  hero_image_url: "Foto principal",
  about_image_url: "Foto institucional",
};
function Login({ onSignedIn }: { onSignedIn: () => void }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const social = async (provider: "google" | "lovable") => {
    setMessage("");
    const result = await lovable.auth.signInWithOAuth(provider, {
      redirect_uri: `${window.location.origin}/auth`,
    });
    if (result.error) {
      setMessage(result.error.message);
      return;
    }
    if (!result.redirected) onSignedIn();
  };
  return (
    <div className="section-wrap admin-login">
      <span className="eyebrow">ACESSO RESTRITO</span>
      <h1>
        O outro lado
        <br />
        da <em>arte.</em>
      </h1>
      <form
        className="form-fields"
        onSubmit={async (e) => {
          e.preventDefault();
          setBusy(true);
          setMessage("");
          const { error } = await supabase.auth.signInWithPassword({ email, password });
          setBusy(false);
          if (error) setMessage("Não foi possível entrar. Confira seu e-mail e senha.");
          else onSignedIn();
        }}
      >
        <label>
          E-mail
          <input
            type="email"
            autoComplete="username"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
        </label>
        <label>
          Senha
          <input
            type="password"
            autoComplete="current-password"
            required
            minLength={8}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
        </label>
        <Button type="submit" disabled={busy}>
          {busy ? "ENTRANDO…" : "ENTRAR NA ADMINISTRAÇÃO"} <ArrowUpRight />
        </Button>
      </form>
      <div className="social-buttons">
        <Button variant="outline" className="social-button" onClick={() => social("google")}>
          <svg aria-hidden="true" viewBox="0 0 24 24">
            <path
              fill="#4285F4"
              d="M23.49 12.27c0-.79-.07-1.54-.19-2.27H12v4.51h6.47c-.29 1.48-1.14 2.73-2.4 3.58v3h3.86c2.26-2.09 3.56-5.17 3.56-8.82z"
            />
            <path
              fill="#34A853"
              d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.86-3c-1.08.72-2.45 1.16-4.07 1.16-3.13 0-5.78-2.11-6.73-4.96H1.29v3.09C3.26 21.3 7.31 24 12 24z"
            />
            <path
              fill="#FBBC05"
              d="M5.27 14.29c-.25-.72-.38-1.49-.38-2.29s.14-1.57.38-2.29V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.98-3.09z"
            />
            <path
              fill="#EA4335"
              d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.98 3.09c.95-2.85 3.6-4.96 6.73-4.96z"
            />
          </svg>
          Entrar com Google
        </Button>
        <Button variant="outline" className="social-button" onClick={() => social("lovable")}>
          <LovableMark />
          Entrar com Lovable
        </Button>
      </div>
      <Button
        variant="link"
        onClick={async () => {
          if (!email) {
            setMessage("Informe seu e-mail primeiro.");
            return;
          }
          const { error } = await supabase.auth.resetPasswordForEmail(email, {
            redirectTo: window.location.origin + "/reset-password",
          });
          setMessage(
            error
              ? "Não foi possível enviar o e-mail."
              : "Se a conta existir, você receberá as instruções por e-mail.",
          );
        }}
      >
        Esqueci minha senha
      </Button>
      {message && (
        <p role="status" className="admin-message">
          {message}
        </p>
      )}
      <p className="field-help">
        Somente contas autorizadas pelo estúdio têm acesso administrativo.
      </p>
    </div>
  );
}
export function AdminPage() {
  const [userId, setUserId] = useState<string | null>(null);
  const [checking, setChecking] = useState(true);
  const [tab, setTab] = useState(0);
  const [editor, setEditor] = useState<Editor | null>(null);
  const [selected, setSelected] = useState<Booking | null>(null);
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  const [name, setName] = useState("");
  const [date, setDate] = useState("");
  const [artistFilter, setArtistFilter] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [styleIds, setStyleIds] = useState<string[]>([]);
  const qc = useQueryClient();
  const getData = useServerFn(getAdminData);
  const save = useServerFn(saveAdminItem);
  const remove = useServerFn(removeAdminItem);
  const changeBooking = useServerFn(updateBooking);
  const saveStyles = useServerFn(saveArtistStyles);
  const sign = useServerFn(signAdminPhoto);
  async function check() {
    const { data } = await supabase.auth.getUser();
    setUserId(data.user?.id ?? null);
    setChecking(false);
  }
  useEffect(() => {
    void check();
  }, []);
  const admin = useQuery({
    queryKey: ["seven-admin", userId],
    queryFn: () => getData(),
    enabled: !!userId,
    retry: false,
  });
  async function refresh() {
    await Promise.all([
      qc.invalidateQueries({ queryKey: ["seven-admin"] }),
      qc.invalidateQueries({ queryKey: ["seven-public"] }),
      qc.invalidateQueries({ queryKey: ["slots"] }),
    ]);
  }
  async function action(fn: () => Promise<unknown>) {
    setBusy(true);
    setMessage("");
    try {
      await fn();
      setMessage("Alteração salva.");
      await refresh();
    } catch (e) {
      setMessage(e instanceof Error ? e.message : "Não foi possível salvar.");
    } finally {
      setBusy(false);
    }
  }
  if (checking)
    return (
      <div className="section-wrap" role="status">
        Verificando acesso…
      </div>
    );
  if (!userId) return <Login onSignedIn={() => void check()} />;
  if (admin.isPending)
    return (
      <div className="section-wrap" role="status">
        Carregando administração…
      </div>
    );
  if (admin.error || !admin.data)
    return (
      <div className="section-wrap">
        <PageIntro
          eyebrow="ACESSO RESTRITO"
          title="Conta ainda não autorizada."
          description="Sua conta não possui permissão administrativa. Solicite autorização ao responsável pelo estúdio."
        />
        <Button
          variant="outline"
          onClick={async () => {
            await supabase.auth.signOut();
            setUserId(null);
          }}
        >
          <LogOut /> SAIR
        </Button>
        <Button variant="ghost" onClick={() => admin.refetch()}>
          VERIFICAR NOVAMENTE
        </Button>
      </div>
    );
  const data = admin.data;
  const filtered = data.bookings.filter(
    (b) =>
      (!name || b.name.toLowerCase().includes(name.toLowerCase())) &&
      (!date || saoDate(b.starts_at) === date) &&
      (!artistFilter || b.artist_id === artistFilter) &&
      (!statusFilter || b.status === statusFilter),
  );
  const openEditor = (table: Editor["table"], item?: Record<string, unknown>) => {
    const values = { ...defaults[table] };
    if (item)
      for (const key of Object.keys(values)) {
        const value = item[key];
        if (
          typeof value === "string" ||
          typeof value === "number" ||
          typeof value === "boolean" ||
          value === null
        )
          values[key] = value;
      }
    if (table === "availability_blocks") {
      for (const key of ["starts_at", "ends_at"])
        if (typeof values[key] === "string" && values[key]) {
          const instant = new Date(String(values[key]));
          const day = saoDate(instant);
          const time = instant.toLocaleTimeString("en-GB", {
            timeZone: "America/Sao_Paulo",
            hour: "2-digit",
            minute: "2-digit",
          });
          values[key] = day + "T" + time;
        }
    }
    const id = typeof item?.["id"] === "string" ? item["id"] : undefined;
    setEditor({ table, values, ...(id ? { id } : {}) });
    setStyleIds(id ? data.relations.filter((r) => r.artist_id === id).map((r) => r.style_id) : []);
    setMessage("");
  };
  const deleteItem = (
    table: "artists" | "availability_rules" | "availability_blocks" | "portfolio_items" | "reviews",
    id: string,
  ) => {
    if (window.confirm("Remover este registro? Esta ação não pode ser desfeita."))
      void action(() => remove({ data: { table, id } }));
  };
  async function upload(file: File, key: string) {
    setBusy(true);
    setMessage("");
    try {
      if (
        file.size > 10 * 1024 * 1024 ||
        !["image/jpeg", "image/png", "image/webp", "image/avif"].includes(file.type)
      )
        throw new Error("Envie uma imagem JPG, PNG, WebP ou AVIF de até 10 MB.");
      const path = `${crypto.randomUUID()}/${file.name.replace(/[^a-zA-Z0-9._-]/g, "_")}`;
      const { error } = await supabase.storage
        .from("studio-images")
        .upload(path, file, { contentType: file.type });
      if (error) throw new Error("Não foi possível enviar a foto.");
      setEditor((e) => (e ? { ...e, values: { ...e.values, [key]: path } } : e));
      setMessage("Foto enviada. Salve o registro para aplicá-la.");
    } catch (e) {
      setMessage(e instanceof Error ? e.message : "Falha no envio.");
    } finally {
      setBusy(false);
    }
  }
  const rows = (
    table: "artists" | "availability_rules" | "availability_blocks" | "portfolio_items" | "reviews",
    items: Record<string, unknown>[],
    title: (item: Record<string, unknown>) => string,
    subtitle: (item: Record<string, unknown>) => string,
  ) => (
    <div className="admin-list">
      {items.length ? (
        items.map((item) => (
          <div className="admin-row" key={String(item["id"])}>
            <div>
              <h3>{title(item)}</h3>
              <p>{subtitle(item)}</p>
            </div>
            <div className="admin-row-actions">
              <Button
                variant="ghost"
                size="icon"
                title="Editar"
                aria-label={`Editar ${title(item)}`}
                onClick={() => openEditor(table, item)}
              >
                <Pencil />
              </Button>
              <Button
                variant="ghost"
                size="icon"
                title="Remover"
                aria-label={`Remover ${title(item)}`}
                disabled={busy}
                onClick={() => deleteItem(table, String(item["id"]))}
              >
                <Trash2 />
              </Button>
            </div>
          </div>
        ))
      ) : (
        <div className="empty-state">Nenhum registro cadastrado.</div>
      )}
    </div>
  );
  return (
    <div className="section-wrap admin-page">
      <div className="admin-heading">
        <div>
          <span className="eyebrow">SEVEN TATTOO / ADMINISTRAÇÃO</span>
          <h1 className="font-display text-5xl">O cuidado por trás da arte.</h1>
        </div>
        <Button
          variant="outline"
          onClick={async () => {
            await supabase.auth.signOut();
            setUserId(null);
          }}
        >
          <LogOut /> SAIR
        </Button>
      </div>
      <nav className="admin-tabs" aria-label="Administração">
        {tabs.map((label, i) => (
          <Button key={label} variant={tab === i ? "default" : "ghost"} onClick={() => setTab(i)}>
            {label}
          </Button>
        ))}
      </nav>
      {message && !editor && (
        <p className="admin-message" role="status">
          {message}
        </p>
      )}
      {tab === 0 && (
        <>
          <div className="admin-grid">
            {["Total de solicitações", "Pendentes", "Confirmados", "Cancelados", "Concluídos"].map(
              (label, i) => (
                <div className="metric" key={label}>
                  <strong>{data.counts[i === 0 ? 4 : i - 1] ?? 0}</strong>
                  <span>{label}</span>
                </div>
              ),
            )}
          </div>
          <div className="admin-heading">
            <h2>Próximos atendimentos</h2>
          </div>
          {data.bookings
            .filter(
              (b) =>
                new Date(b.starts_at) > new Date() && ["pendente", "confirmado"].includes(b.status),
            )
            .sort((a, b) => a.starts_at.localeCompare(b.starts_at))
            .slice(0, 10)
            .map((b) => (
              <div className="admin-row" key={b.id}>
                <div>
                  <h3>{b.name}</h3>
                  <p>
                    {displayDate(b.starts_at)} · {b.artists?.name}
                  </p>
                </div>
                <Button variant="outline" onClick={() => setSelected(b)}>
                  DETALHES <ArrowUpRight />
                </Button>
              </div>
            ))}
        </>
      )}
      {tab === 1 && (
        <>
          <div className="admin-filters">
            <input
              aria-label="Pesquisar cliente"
              placeholder="Nome do cliente"
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
            <input
              aria-label="Filtrar por data"
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
            />
            <select
              aria-label="Filtrar artista"
              value={artistFilter}
              onChange={(e) => setArtistFilter(e.target.value)}
            >
              <option value="">Todos os artistas</option>
              {data.artists.map((a) => (
                <option key={a.id} value={a.id}>
                  {a.name}
                </option>
              ))}
            </select>
            <select
              aria-label="Filtrar status"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
            >
              <option value="">Todos os status</option>
              {Object.entries(statuses).map(([value, label]) => (
                <option key={value} value={value}>
                  {label}
                </option>
              ))}
            </select>
          </div>
          <p className="field-help">
            Exibindo até 500 solicitações recentes. Os totais incluem todos os registros.
          </p>
          <div className="admin-list">
            {filtered.map((b) => (
              <div className="admin-row" key={b.id}>
                <div>
                  <h3>{b.name}</h3>
                  <p>
                    {b.code} · {displayDate(b.starts_at)} · {b.artists?.name}
                  </p>
                </div>
                <span className={`status-badge status-${b.status}`}>
                  {b.status === "pendente" && b.hold_until && new Date(b.hold_until) <= new Date()
                    ? "Pendente · prazo expirado"
                    : statuses[b.status]}
                </span>
                <Button variant="outline" onClick={() => setSelected(b)}>
                  DETALHES <ArrowUpRight />
                </Button>
              </div>
            ))}
            {!filtered.length && <div className="empty-state">Nenhuma solicitação encontrada.</div>}
          </div>
        </>
      )}
      {tab === 2 && (
        <>
          <div className="admin-heading">
            <h2>Disponibilidade e bloqueios</h2>
            <Button onClick={() => openEditor("availability_blocks")}>
              <Plus /> ADICIONAR BLOQUEIO
            </Button>
          </div>
          <p>
            Fuso America/Sao_Paulo. Para bloquear um dia inteiro, use 00:00 até 00:00 do dia
            seguinte. “Estúdio inteiro” vale para todos os artistas.
          </p>
          <AdminCalendar data={data} />
          {rows(
            "availability_blocks",
            data.blocks,
            (b) => String(b["reason"] || "Bloqueio"),
            (b) =>
              `${b["artist_id"] ? data.artists.find((a) => a.id === b["artist_id"])?.name : "Estúdio inteiro"} · ${displayDate(String(b["starts_at"]))} até ${displayDate(String(b["ends_at"]))}`,
          )}
          <div className="admin-heading">
            <h2>Regras semanais</h2>
            <Button variant="outline" onClick={() => openEditor("availability_rules")}>
              <Plus /> ADICIONAR REGRA
            </Button>
          </div>
          {rows(
            "availability_rules",
            data.rules,
            (r) =>
              `${data.artists.find((a) => a.id === r["artist_id"])?.name ?? "Artista"} · ${weekdays[Number(r["weekday"])]}`,
            (r) =>
              `${r["start_time"]} — ${r["end_time"]} · intervalos de ${r["interval_minutes"]} minutos`,
          )}
        </>
      )}
      {tab === 3 && (
        <>
          <div className="admin-heading">
            <h2>Artistas</h2>
            <Button onClick={() => openEditor("artists")}>
              <Plus /> NOVO ARTISTA
            </Button>
          </div>
          {rows(
            "artists",
            data.artists,
            (a) => String(a["name"]),
            (a) => `${a["active"] ? "Ativo" : "Inativo"} · ${a["bio"]}`,
          )}
        </>
      )}
      {tab === 4 && (
        <>
          <div className="admin-heading">
            <h2>Portfólio</h2>
            <Button onClick={() => openEditor("portfolio_items")}>
              <Plus /> NOVO TRABALHO
            </Button>
          </div>
          {rows(
            "portfolio_items",
            data.portfolio,
            (p) => String(p["title"] || p["alt"]),
            (p) => (p["published"] ? "Publicado" : "Não publicado"),
          )}
        </>
      )}
      {tab === 5 && (
        <>
          <div className="admin-heading">
            <h2>Avaliações</h2>
            <Button onClick={() => openEditor("reviews")}>
              <Plus /> NOVA AVALIAÇÃO
            </Button>
          </div>
          {rows(
            "reviews",
            data.reviews,
            (r) => String(r["name"]),
            (r) => `${r["published"] ? "Publicada" : "Não publicada"} · ${r["body"]}`,
          )}
        </>
      )}
      {tab === 6 && (
        <>
          <div className="admin-heading">
            <h2>Configurações do estúdio</h2>
            <Button onClick={() => openEditor("site_settings", data.settings ?? undefined)}>
              <Pencil /> EDITAR CONFIGURAÇÕES
            </Button>
          </div>
          <dl className="review-summary">
            {data.settings &&
              Object.keys(defaults.site_settings)
                .filter((k) => !k.includes("image"))
                .map((k) => (
                  <div key={k}>
                    <dt>{labels[k]}</dt>
                    <dd>{String(data.settings?.[k as keyof NonNullable<typeof data.settings>])}</dd>
                  </div>
                ))}
          </dl>
        </>
      )}
      {tab === 7 && (
        <>
          <h2>Estilos de tatuagem</h2>
          {data.styles.map((s) => (
            <div className="admin-row" key={s.id}>
              <div>
                <h3>{s.name}</h3>
                <p>{s.description}</p>
              </div>
              <Button variant="outline" onClick={() => openEditor("tattoo_styles", s)}>
                <Pencil /> EDITAR
              </Button>
            </div>
          ))}
        </>
      )}
      <Dialog
        open={!!editor}
        onOpenChange={(v) => {
          if (!v) setEditor(null);
        }}
      >
        <DialogContent className="admin-dialog">
          <DialogTitle className="font-display text-3xl">
            {editor?.id ? "Editar registro" : "Novo registro"}
          </DialogTitle>
          {editor && (
            <form
              className="form-fields"
              onSubmit={async (e) => {
                e.preventDefault();
                await action(async () => {
                  const values = { ...editor.values };
                  if (editor.table === "availability_blocks") {
                    values["starts_at"] = new Date(
                      String(values["starts_at"]) + ":00-03:00",
                    ).toISOString();
                    values["ends_at"] = new Date(
                      String(values["ends_at"]) + ":00-03:00",
                    ).toISOString();
                  }
                  const input = {
                    table: editor.table,
                    ...(editor.id ? { id: editor.id } : {}),
                    values,
                  };
                  await save({ data: input as Parameters<typeof save>[0]["data"] });
                  if (editor.table === "artists" && editor.id)
                    await saveStyles({ data: { artist_id: editor.id, style_ids: styleIds } });
                  setEditor(null);
                });
              }}
            >
              {Object.entries(editor.values).map(([key, value]) => {
                const label = labels[key] ?? key;
                if (typeof value === "boolean")
                  return (
                    <label className="checkbox-label" key={key}>
                      <input
                        type="checkbox"
                        checked={value}
                        onChange={(e) =>
                          setEditor({
                            ...editor,
                            values: { ...editor.values, [key]: e.target.checked },
                          })
                        }
                      />
                      {label}
                    </label>
                  );
                if (key === "artist_id" || key === "style_id" || key === "weekday")
                  return (
                    <label key={key}>
                      {label}
                      <select
                        required={key === "artist_id" && editor.table === "availability_rules"}
                        value={value === null ? "" : String(value)}
                        onChange={(e) =>
                          setEditor({
                            ...editor,
                            values: {
                              ...editor.values,
                              [key]:
                                key === "weekday" ? Number(e.target.value) : e.target.value || null,
                            },
                          })
                        }
                      >
                        {key !== "weekday" && (
                          <option value="">
                            {key === "artist_id" && editor.table === "availability_blocks"
                              ? "Estúdio inteiro"
                              : "Não definido"}
                          </option>
                        )}
                        {(key === "weekday"
                          ? weekdays.map((name, i) => ({ id: String(i), name }))
                          : key === "artist_id"
                            ? data.artists
                            : data.styles
                        ).map((a) => (
                          <option key={a.id} value={a.id}>
                            {a.name}
                          </option>
                        ))}
                      </select>
                    </label>
                  );
                if (key.includes("image_url"))
                  return (
                    <label key={key}>
                      {label}
                      <input
                        type="file"
                        accept="image/jpeg,image/png,image/webp,image/avif"
                        onChange={(e) => {
                          const f = e.target.files?.[0];
                          if (f) void upload(f, key);
                        }}
                      />
                      <span className="field-help">
                        {value ? "Fotografia definida" : "Nenhuma fotografia definida"}
                      </span>
                      {value && (
                        <div className="flex gap-2">
                          <Button
                            type="button"
                            variant="ghost"
                            onClick={async () => {
                              try {
                                const url = await sign({ data: { path: String(value) } });
                                window.open(url, "_blank", "noopener,noreferrer");
                              } catch {
                                setMessage("Não foi possível abrir a fotografia.");
                              }
                            }}
                          >
                            VISUALIZAR FOTO
                          </Button>
                          <Button
                            type="button"
                            variant="ghost"
                            onClick={() =>
                              setEditor({ ...editor, values: { ...editor.values, [key]: null } })
                            }
                          >
                            REMOVER FOTO
                          </Button>
                        </div>
                      )}
                    </label>
                  );
                if (["bio", "description", "body"].includes(key))
                  return (
                    <label key={key}>
                      {label}
                      <textarea
                        rows={4}
                        maxLength={4000}
                        value={String(value ?? "")}
                        onChange={(e) =>
                          setEditor({
                            ...editor,
                            values: { ...editor.values, [key]: e.target.value },
                          })
                        }
                      />
                    </label>
                  );
                return (
                  <label key={key}>
                    {label}
                    <input
                      required={["name", "slug", "starts_at", "ends_at", "alt"].includes(key)}
                      type={
                        typeof value === "number"
                          ? "number"
                          : key === "starts_at" || key === "ends_at"
                            ? "datetime-local"
                            : key === "start_time" || key === "end_time"
                              ? "time"
                              : "text"
                      }
                      value={String(value ?? "")}
                      onChange={(e) =>
                        setEditor({
                          ...editor,
                          values: {
                            ...editor.values,
                            [key]:
                              typeof value === "number" ? Number(e.target.value) : e.target.value,
                          },
                        })
                      }
                    />
                  </label>
                );
              })}
              {editor.table === "artists" && editor.id && (
                <fieldset>
                  <legend>Especialidades (nenhuma seleção: todos os estilos)</legend>
                  {data.styles.map((s) => (
                    <label className="checkbox-label" key={s.id}>
                      <input
                        type="checkbox"
                        checked={styleIds.includes(s.id)}
                        onChange={(e) =>
                          setStyleIds((ids) =>
                            e.target.checked ? [...ids, s.id] : ids.filter((id) => id !== s.id),
                          )
                        }
                      />
                      {s.name}
                    </label>
                  ))}
                </fieldset>
              )}
              {editor.table === "artists" && !editor.id && (
                <p className="field-help">
                  Após salvar o artista, edite-o para configurar as especialidades. Sem seleção,
                  todos os estilos são aceitos.
                </p>
              )}
              {message && (
                <p className="admin-message" role="status">
                  {message}
                </p>
              )}
              <Button type="submit" disabled={busy}>
                <Save /> {busy ? "SALVANDO…" : "SALVAR"}
              </Button>
            </form>
          )}
        </DialogContent>
      </Dialog>
      <Dialog
        open={!!selected}
        onOpenChange={(v) => {
          if (!v) setSelected(null);
        }}
      >
        <DialogContent className="admin-dialog">
          <DialogTitle className="font-display text-3xl">
            {selected?.code} · {selected?.name}
          </DialogTitle>
          {selected && (
            <BookingDetail
              booking={selected}
              data={data}
              busy={busy}
              onUpdate={async (values) => {
                await action(() => changeBooking({ data: { id: selected.id, ...values } }));
                const latest = await getData();
                setSelected(latest.bookings.find((b) => b.id === selected.id) ?? null);
              }}
            />
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
function AdminCalendar({ data }: { data: AdminData }) {
  const [month, setMonth] = useState(saoDate(new Date()).slice(0, 7));
  const [day, setDay] = useState("");
  const [y, m] = month.split("-").map(Number);
  if (!y || !m) return null;
  const count = new Date(y, m, 0).getDate();
  return (
    <div className="admin-form">
      <label>
        Mês da agenda
        <input
          type="month"
          value={month}
          onChange={(e) => {
            setMonth(e.target.value);
            setDay("");
          }}
        />
      </label>
      <div className="admin-calendar-days">
        {Array.from({ length: count }, (_, i) => {
          const date = `${month}-${String(i + 1).padStart(2, "0")}`;
          const blocked = data.blocks.some(
            (b) =>
              saoDate(b.starts_at) <= date &&
              saoDate(new Date(new Date(b.ends_at).getTime() - 1)) >= date,
          );
          const occupied = data.bookings.some(
            (b) =>
              saoDate(b.starts_at) === date &&
              ["pendente", "confirmado", "concluido"].includes(b.status),
          );
          return (
            <Button
              key={date}
              variant={day === date ? "default" : blocked ? "secondary" : "outline"}
              aria-label={`Ver agenda ${date}`}
              onClick={() => setDay(date)}
            >
              {i + 1}
              {blocked ? <X size={13} /> : occupied ? <CalendarDays size={13} /> : null}
            </Button>
          );
        })}
      </div>
      {day && (
        <>
          <h3>{day.split("-").reverse().join("/")}</h3>
          {data.blocks
            .filter(
              (b) =>
                saoDate(b.starts_at) <= day &&
                saoDate(new Date(new Date(b.ends_at).getTime() - 1)) >= day,
            )
            .map((b) => (
              <p key={b.id}>
                {b.artist_id
                  ? data.artists.find((a) => a.id === b.artist_id)?.name
                  : "Estúdio inteiro"}{" "}
                · {b.reason} · {displayDate(b.starts_at)} até {displayDate(b.ends_at)}
              </p>
            ))}
          {data.bookings
            .filter(
              (b) =>
                saoDate(b.starts_at) === day &&
                ["pendente", "confirmado", "concluido"].includes(b.status),
            )
            .map((b) => (
              <p key={b.id}>
                {displayDate(b.starts_at)} · {b.name} · {b.artists?.name} · {statuses[b.status]}
              </p>
            ))}
        </>
      )}
    </div>
  );
}
function BookingDetail({
  booking,
  data,
  busy,
  onUpdate,
}: {
  booking: Booking;
  data: AdminData;
  busy: boolean;
  onUpdate: (values: {
    status?: "pendente" | "confirmado" | "cancelado" | "concluido";
    internal_notes?: string;
    starts_at?: string;
    ends_at?: string;
  }) => Promise<void>;
}) {
  const detailsFn = useServerFn(getBookingDetails);
  const slotsFn = useServerFn(getSlots);
  const details = useQuery({
    queryKey: [
      "booking-detail",
      booking.id,
      booking.status,
      booking.starts_at,
      booking.internal_notes,
    ],
    queryFn: () => detailsFn({ data: { id: booking.id } }),
  });
  const [notes, setNotes] = useState(booking.internal_notes);
  const [date, setDate] = useState("");
  const slots = useQuery({
    queryKey: ["admin-slots", booking.artist_id, date],
    queryFn: () => slotsFn({ data: { artist: booking.artist_id, from: date, to: date } }),
    enabled: !!date,
  });
  return (
    <>
      <dl className="review-summary">
        <div>
          <dt>Status</dt>
          <dd>{statuses[booking.status]}</dd>
        </div>
        <div>
          <dt>Data e horário</dt>
          <dd>{displayDate(booking.starts_at)}</dd>
        </div>
        <div>
          <dt>Artista / estilo</dt>
          <dd>
            {booking.artists?.name} · {booking.tattoo_styles?.name}
          </dd>
        </div>
        <div>
          <dt>WhatsApp</dt>
          <dd>{booking.whatsapp}</dd>
        </div>
        <div>
          <dt>E-mail</dt>
          <dd>{booking.email}</dd>
        </div>
        <div>
          <dt>Ideia</dt>
          <dd>{booking.idea}</dd>
        </div>
        <div>
          <dt>Tamanho / região</dt>
          <dd>
            {booking.size} · {booking.body_area}
          </dd>
        </div>
        <div>
          <dt>Enquete</dt>
          <dd>
            {booking.quiz_answers && typeof booking.quiz_answers === "object"
              ? Object.entries(booking.quiz_answers).map(([k, v]) => (
                  <p key={k}>
                    {k}: {String(v)}
                  </p>
                ))
              : "—"}
          </dd>
        </div>
      </dl>
      {details.data?.reference && (
        <a href={details.data.reference} target="_blank" rel="noreferrer" className="text-link">
          VER REFERÊNCIA PRIVADA <ArrowUpRight />
        </a>
      )}
      <a
        className="text-link"
        href={whatsappLink(
          booking.whatsapp.startsWith("55") ? booking.whatsapp : "55" + booking.whatsapp,
          `Olá, ${booking.name}! Aqui é do Seven Tattoo. Vamos conversar sobre sua solicitação ${booking.code}?`,
        )}
        target="_blank"
        rel="noreferrer"
      >
        CONTATAR CLIENTE NO WHATSAPP <ArrowUpRight />
      </a>
      <div className="detail-actions">
        <Button
          disabled={busy || booking.status === "confirmado"}
          onClick={() => onUpdate({ status: "confirmado" })}
        >
          <Check /> CONFIRMAR
        </Button>
        <Button
          variant="outline"
          disabled={busy || booking.status === "cancelado"}
          onClick={() => {
            if (window.confirm("Cancelar esta solicitação e liberar o horário?"))
              void onUpdate({ status: "cancelado" });
          }}
        >
          <X /> CANCELAR
        </Button>
        <Button
          variant="outline"
          disabled={busy || booking.status === "concluido"}
          onClick={() => onUpdate({ status: "concluido" })}
        >
          <Check /> CONCLUIR
        </Button>
      </div>
      <div className="admin-form form-fields">
        <label>
          Observações internas
          <textarea maxLength={4000} value={notes} onChange={(e) => setNotes(e.target.value)} />
        </label>
        <Button
          variant="outline"
          disabled={busy}
          onClick={() => onUpdate({ internal_notes: notes })}
        >
          <Save /> SALVAR OBSERVAÇÕES
        </Button>
        <label>
          Remarcar para
          <input
            type="date"
            min={saoDate(new Date())}
            value={date}
            onChange={(e) => setDate(e.target.value)}
          />
        </label>
        {date && (
          <div className="choice-grid">
            {slots.data?.map((s) => (
              <Button
                key={s.starts_at}
                variant="outline"
                disabled={busy}
                onClick={() =>
                  onUpdate({
                    starts_at: s.starts_at,
                    ends_at: s.ends_at,
                    ...(booking.status === "cancelado" ? { status: "pendente" as const } : {}),
                  })
                }
              >
                {new Date(s.starts_at).toLocaleTimeString("pt-BR", {
                  timeZone: "America/Sao_Paulo",
                  hour: "2-digit",
                  minute: "2-digit",
                })}
              </Button>
            ))}
            {slots.isFetching ? (
              <p>Consultando horários…</p>
            ) : !slots.data?.length ? (
              <p>Nenhum horário disponível.</p>
            ) : null}
          </div>
        )}
      </div>
      <h3>Histórico</h3>
      {details.data?.events.map((e) => (
        <p key={e.id}>
          {displayDate(e.created_at)} · {e.event}
        </p>
      ))}
      {details.error && <p role="alert">Não foi possível carregar o histórico.</p>}
      <p className="field-help">
        Referências são acessíveis por cinco minutos. Horários seguem as regras atuais do estúdio.
      </p>
      <span className="sr-only">{data.settings?.studio_name}</span>
    </>
  );
}
export function ResetPasswordPage() {
  const [recovery, setRecovery] = useState(false);
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  useEffect(() => {
    if (window.location.hash.includes("type=recovery")) setRecovery(true);
    else if (window.location.search.includes("type=recovery")) setRecovery(true);
  }, []);
  return (
    <div className="section-wrap admin-login">
      <PageIntro eyebrow="ACESSO SEVEN" title="Uma nova senha." />
      {recovery ? (
        <form
          className="form-fields"
          onSubmit={async (e) => {
            e.preventDefault();
            setBusy(true);
            const { error } = await supabase.auth.updateUser({ password });
            setBusy(false);
            setMessage(
              error
                ? "Não foi possível atualizar. Solicite um novo link."
                : "Senha atualizada. Você pode entrar na administração.",
            );
          }}
        >
          <label>
            Nova senha
            <input
              type="password"
              autoComplete="new-password"
              minLength={8}
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </label>
          <Button disabled={busy}>
            SALVAR NOVA SENHA <Save />
          </Button>
        </form>
      ) : (
        <p>Abra esta página pelo link de recuperação recebido por e-mail.</p>
      )}
      {message && <p role="status">{message}</p>}
      <Link to="/admin" className="text-link">
        VOLTAR AO ACESSO <ArrowUpRight />
      </Link>
    </div>
  );
}
