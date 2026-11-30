import { createServerFn } from "@tanstack/react-start";
import { getRequest } from "@tanstack/react-start/server";
import { createClient } from "@supabase/supabase-js";
import { z } from "zod";
import type { Database, Json } from "@/integrations/supabase/types";
import { bookingSchema, type Receipt } from "./schema";

export const getPublicData = createServerFn({ method: "GET" }).handler(async () => {
  const key = process.env["SUPABASE_PUBLISHABLE_KEY"];
  const url = process.env["SUPABASE_URL"];
  if (!key || !url) throw new Error("O serviço está indisponível. Tente novamente.");
  const db = createClient<Database>(url, key, {
    auth: { persistSession: false, autoRefreshToken: false },
    global: {
      fetch: (input, init) => {
        const h = new Headers(init?.headers);
        if (key.startsWith("sb_") && h.get("Authorization") === `Bearer ${key}`)
          h.delete("Authorization");
        h.set("apikey", key);
        return fetch(input, { ...init, headers: h });
      },
    },
  });
  const results = await Promise.all([
    db.from("tattoo_styles").select("*").order("name").limit(30),
    db.from("artists").select("*").eq("active", true).order("name").limit(100),
    db.from("artist_styles").select("*").limit(500),
    db
      .from("portfolio_items")
      .select("*")
      .eq("published", true)
      .order("created_at", { ascending: false })
      .limit(200),
    db
      .from("reviews")
      .select("*")
      .eq("published", true)
      .order("created_at", { ascending: false })
      .limit(100),
    db.from("site_settings").select("*").eq("id", 1).single(),
  ]);
  for (const r of results) if (r.error) throw new Error("Não foi possível carregar o conteúdo.");
  const [styles, artists, relations, portfolio, reviews, settings] = results;
  // Sign only paths read through public RLS, never arbitrary client-provided paths.
  const sign = async (path: string | null) => {
    if (!path || path.startsWith("/") || path.startsWith("https://")) return path;
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { data } = await supabaseAdmin.storage.from("studio-images").createSignedUrl(path, 3600);
    return data?.signedUrl ?? null;
  };
  return {
    styles: await Promise.all(
      (styles?.data ?? []).map(async (s) => ({ ...s, image_url: await sign(s.image_url) })),
    ),
    artists: await Promise.all(
      (artists?.data ?? []).map(async (a) => ({ ...a, image_url: await sign(a.image_url) })),
    ),
    relations: relations?.data ?? [],
    portfolio: await Promise.all(
      (portfolio?.data ?? []).map(async (p) => ({
        ...p,
        image_url: (await sign(p.image_url)) ?? "",
      })),
    ),
    reviews: reviews?.data ?? [],
    settings: settings?.data
      ? {
          ...settings.data,
          hero_image_url: await sign(settings.data.hero_image_url),
          about_image_url: await sign(settings.data.about_image_url),
        }
      : null,
  };
});
export const getSlots = createServerFn({ method: "POST" })
  .inputValidator(
    z.object({
      artist: z.string().uuid(),
      from: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
      to: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
    }),
  )
  .handler(async ({ data }) => {
    const key = process.env["SUPABASE_PUBLISHABLE_KEY"];
    const url = process.env["SUPABASE_URL"];
    if (!key || !url) throw new Error("Serviço indisponível");
    const result = await fetch(`${url}/rest/v1/rpc/available_slots`, {
      method: "POST",
      headers: { apikey: key, "Content-Type": "application/json" },
      body: JSON.stringify({ p_artist: data.artist, p_from: data.from, p_to: data.to }),
    });
    if (!result.ok) throw new Error("Não foi possível consultar os horários.");
    return z
      .array(z.object({ starts_at: z.string(), ends_at: z.string() }))
      .parse(await result.json());
  });
async function rateLimit(kind: string, max: number) {
  const request = getRequest();
  const ip =
    request.headers.get("cf-connecting-ip") ??
    request.headers.get("x-forwarded-for")?.split(",")[0] ??
    "unknown";
  const hash = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(kind + ":" + ip));
  const key = Array.from(new Uint8Array(hash), (b) => b.toString(16).padStart(2, "0")).join("");
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  const { data, error } = await supabaseAdmin.rpc("check_request_limit", {
    p_key: key,
    p_max: max,
  });
  if (error || !data) throw new Error("Muitas tentativas. Aguarde antes de tentar novamente.");
}
export const submitBooking = createServerFn({ method: "POST" })
  .inputValidator(bookingSchema)
  .handler(async ({ data }) => {
    await rateLimit("booking", 10);
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    let reference_path: string | null = null;
    if (data.reference) {
      const raw = atob(data.reference.base64);
      if (raw.length > 5 * 1024 * 1024) throw new Error("Referência deve ter no máximo 5 MB.");
      const bytes = Uint8Array.from(raw, (c) => c.charCodeAt(0));
      const jpg = bytes[0] === 255 && bytes[1] === 216;
      const png = bytes[0] === 137 && bytes[1] === 80;
      const webp =
        String.fromCharCode(...bytes.slice(0, 4)) === "RIFF" &&
        String.fromCharCode(...bytes.slice(8, 12)) === "WEBP";
      if (
        !(data.reference.type === "image/jpeg"
          ? jpg
          : data.reference.type === "image/png"
            ? png
            : webp)
      )
        throw new Error("Formato de imagem inválido.");
      reference_path = `${crypto.randomUUID()}/reference`;
      const uploaded = await supabaseAdmin.storage
        .from("booking-references")
        .upload(reference_path, bytes, { contentType: data.reference.type });
      if (uploaded.error) throw new Error("Não foi possível guardar a referência.");
    }
    const { reference, ...fields } = data;
    void reference;
    const { data: receipt, error } = await supabaseAdmin.rpc("create_booking", {
      p_data: { ...fields, reference_path } as Json,
    });
    if (error) {
      if (reference_path)
        await supabaseAdmin.storage.from("booking-references").remove([reference_path]);
      if (error.message.includes("CONFLICT") || error.code === "23P01")
        throw new Error(
          "Esse horário acabou de ficar indisponível. Escolha outro; seus dados foram preservados.",
        );
      throw new Error("Não foi possível registrar a solicitação. Confira os dados e o horário.");
    }
    return receipt as unknown as Receipt;
  });
export const lookupBooking = createServerFn({ method: "POST" })
  .inputValidator(
    z.object({
      code: z
        .string()
        .trim()
        .toUpperCase()
        .regex(/^ST-[A-Z0-9]{6}$/),
      email: z.string().trim().email().max(254),
    }),
  )
  .handler(async ({ data }) => {
    await rateLimit("lookup", 20);
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { data: receipt, error } = await supabaseAdmin.rpc("lookup_booking", {
      p_code: data.code,
      p_email: data.email,
    });
    if (error || !receipt)
      throw new Error("Solicitação não encontrada. Confira o código e o e-mail.");
    return receipt as unknown as Receipt;
  });
