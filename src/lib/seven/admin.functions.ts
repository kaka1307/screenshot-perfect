import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import type { Database } from "@/integrations/supabase/types";
import type { SupabaseClient } from "@supabase/supabase-js";
async function authorize(db: SupabaseClient<Database>, userId: string) {
  const { data, error } = await db.rpc("has_role", { _user_id: userId, _role: "admin" });
  if (error || !data) throw new Error("Acesso restrito à administração do estúdio.");
}
export const getAdminData = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    await authorize(context.supabase, context.userId);
    const db = context.supabase;
    const results = await Promise.all([
      db
        .from("bookings")
        .select("*, artists(name), tattoo_styles(name)")
        .order("starts_at", { ascending: false })
        .limit(500),
      db.from("artists").select("*").order("name").limit(100),
      db.from("availability_rules").select("*").order("weekday").limit(500),
      db.from("availability_blocks").select("*").order("starts_at").limit(500),
      db.from("portfolio_items").select("*").order("created_at", { ascending: false }).limit(500),
      db.from("reviews").select("*").order("created_at", { ascending: false }).limit(500),
      db.from("site_settings").select("*").eq("id", 1).single(),
      db.from("tattoo_styles").select("*").order("name").limit(30),
      db.from("artist_styles").select("*").limit(500),
    ]);
    for (const r of results)
      if (r.error) throw new Error("Não foi possível carregar a administração.");
    const counts = await Promise.all(
      ["pendente", "confirmado", "cancelado", "concluido", "all"].map(async (status) => {
        let q = db.from("bookings").select("id", { count: "exact", head: true });
        if (status !== "all") q = q.eq("status", status);
        const { count, error } = await q;
        if (error) throw new Error("Não foi possível consultar os totais.");
        return count ?? 0;
      }),
    );
    return {
      bookings: results[0]?.data ?? [],
      artists: results[1]?.data ?? [],
      rules: results[2]?.data ?? [],
      blocks: results[3]?.data ?? [],
      portfolio: results[4]?.data ?? [],
      reviews: results[5]?.data ?? [],
      settings: results[6]?.data ?? null,
      styles: results[7]?.data ?? [],
      relations: results[8]?.data ?? [],
      counts,
    };
  });
const image = z.string().max(1200).nullable().default(null);
const artist = z.object({
  name: z.string().trim().min(2).max(120),
  slug: z
    .string()
    .regex(/^[a-z0-9-]+$/)
    .max(100),
  bio: z.string().max(4000),
  active: z.boolean(),
  image_url: image,
});
const rule = z.object({
  artist_id: z.string().uuid(),
  weekday: z.number().int().min(0).max(6),
  start_time: z.string().regex(/^\d{2}:\d{2}(:\d{2})?$/),
  end_time: z.string().regex(/^\d{2}:\d{2}(:\d{2})?$/),
  interval_minutes: z.number().int().min(15).max(480),
});
const block = z.object({
  artist_id: z.string().uuid().nullable(),
  starts_at: z.string().datetime({ offset: true }),
  ends_at: z.string().datetime({ offset: true }),
  reason: z.string().max(500),
});
const portfolio = z.object({
  title: z.string().max(200),
  artist_id: z.string().uuid().nullable(),
  style_id: z.string().uuid().nullable(),
  image_url: z.string().min(1).max(1200),
  alt: z.string().min(2).max(500),
  published: z.boolean(),
});
const review = z.object({
  name: z.string().min(2).max(120),
  body: z.string().min(5).max(4000),
  rating: z.number().int().min(1).max(5),
  published: z.boolean(),
});
const settings = z.object({
  studio_name: z.string().min(2).max(120),
  description: z.string().max(1000),
  whatsapp: z.string().regex(/^\d{10,15}$/),
  address: z.string().max(500),
  instagram: z
    .string()
    .regex(/^@?[a-zA-Z0-9._]*$/)
    .max(100),
  minimum_notice_hours: z.number().int().min(0).max(720),
  booking_horizon_days: z.number().int().min(1).max(365),
  auto_confirm: z.boolean(),
  pending_hold_hours: z.number().int().min(1).max(168),
  hero_image_url: image,
  about_image_url: image,
});
const style = z.object({
  name: z.string().min(2).max(100),
  description: z.string().max(2000),
  image_url: image,
  alt: z.string().max(500),
});
const mutation = z.discriminatedUnion("table", [
  z.object({ table: z.literal("artists"), id: z.string().uuid().optional(), values: artist }),
  z.object({
    table: z.literal("availability_rules"),
    id: z.string().uuid().optional(),
    values: rule,
  }),
  z.object({
    table: z.literal("availability_blocks"),
    id: z.string().uuid().optional(),
    values: block,
  }),
  z.object({
    table: z.literal("portfolio_items"),
    id: z.string().uuid().optional(),
    values: portfolio,
  }),
  z.object({ table: z.literal("reviews"), id: z.string().uuid().optional(), values: review }),
  z.object({ table: z.literal("site_settings"), values: settings }),
  z.object({ table: z.literal("tattoo_styles"), id: z.string().uuid(), values: style }),
]);
export const saveAdminItem = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator(mutation)
  .handler(async ({ context, data }) => {
    await authorize(context.supabase, context.userId);
    let error;
    if (data.table === "site_settings") {
      ({ error } = await context.supabase.from("site_settings").update(data.values).eq("id", 1));
    } else if (data.table === "tattoo_styles") {
      ({ error } = await context.supabase
        .from("tattoo_styles")
        .update(data.values)
        .eq("id", data.id));
    } else if (data.table === "artists") {
      ({ error } = data.id
        ? await context.supabase.from("artists").update(data.values).eq("id", data.id)
        : await context.supabase.from("artists").insert(data.values));
    } else if (data.table === "availability_rules") {
      ({ error } = data.id
        ? await context.supabase.from("availability_rules").update(data.values).eq("id", data.id)
        : await context.supabase.from("availability_rules").insert(data.values));
    } else if (data.table === "availability_blocks") {
      ({ error } = data.id
        ? await context.supabase.from("availability_blocks").update(data.values).eq("id", data.id)
        : await context.supabase.from("availability_blocks").insert(data.values));
    } else if (data.table === "portfolio_items") {
      ({ error } = data.id
        ? await context.supabase.from("portfolio_items").update(data.values).eq("id", data.id)
        : await context.supabase.from("portfolio_items").insert(data.values));
    } else {
      ({ error } = data.id
        ? await context.supabase.from("reviews").update(data.values).eq("id", data.id)
        : await context.supabase.from("reviews").insert(data.values));
    }
    if (error)
      throw new Error("Não foi possível salvar. Confira os campos e os vínculos existentes.");
    return { success: true };
  });
export const removeAdminItem = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator(
    z.object({
      table: z.enum([
        "artists",
        "availability_rules",
        "availability_blocks",
        "portfolio_items",
        "reviews",
      ]),
      id: z.string().uuid(),
    }),
  )
  .handler(async ({ context, data }) => {
    await authorize(context.supabase, context.userId);
    const { error } = await context.supabase.from(data.table).delete().eq("id", data.id);
    if (error)
      throw new Error(
        "Não foi possível remover. O registro pode estar vinculado a um agendamento.",
      );
    return { success: true };
  });
export const saveArtistStyles = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator(
    z.object({ artist_id: z.string().uuid(), style_ids: z.array(z.string().uuid()).max(30) }),
  )
  .handler(async ({ context, data }) => {
    await authorize(context.supabase, context.userId);
    const { error } = await context.supabase.rpc("set_artist_styles", {
      p_artist: data.artist_id,
      p_styles: data.style_ids,
    });
    if (error) throw new Error("Não foi possível atualizar as especialidades.");
    return { success: true };
  });
export const updateBooking = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator(
    z.object({
      id: z.string().uuid(),
      status: z.enum(["pendente", "confirmado", "cancelado", "concluido"]).optional(),
      internal_notes: z.string().max(4000).optional(),
      starts_at: z.string().datetime({ offset: true }).optional(),
      ends_at: z.string().datetime({ offset: true }).optional(),
    }),
  )
  .handler(async ({ context, data }) => {
    await authorize(context.supabase, context.userId);
    const { id, ...values } = data;
    const { error } = await context.supabase.rpc("admin_update_booking", {
      p_id: id,
      p_values: values,
    });
    if (error)
      throw new Error(
        error.message.includes("CONFLICT") || error.code === "23P01"
          ? "Este horário não está disponível. Escolha outro."
          : "Não foi possível atualizar: confira a disponibilidade e a antecedência.",
      );
    return { success: true };
  });
export const getBookingDetails = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator(z.object({ id: z.string().uuid() }))
  .handler(async ({ context, data }) => {
    await authorize(context.supabase, context.userId);
    const { data: booking, error } = await context.supabase
      .from("bookings")
      .select("reference_path")
      .eq("id", data.id)
      .single();
    if (error) throw new Error("Solicitação não encontrada.");
    const { data: events } = await context.supabase
      .from("booking_events")
      .select("*")
      .eq("booking_id", data.id)
      .order("created_at", { ascending: false })
      .limit(100);
    let reference: string | null = null;
    if (booking.reference_path) {
      const signed = await context.supabase.storage
        .from("booking-references")
        .createSignedUrl(booking.reference_path, 300);
      reference = signed.data?.signedUrl ?? null;
    }
    return { events: events ?? [], reference };
  });
export const signAdminPhoto = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator(z.object({ path: z.string().max(1200) }))
  .handler(async ({ context, data }) => {
    await authorize(context.supabase, context.userId);
    if (data.path.startsWith("/") || data.path.startsWith("https://")) return data.path;
    const { data: signed, error } = await context.supabase.storage
      .from("studio-images")
      .createSignedUrl(data.path, 3600);
    if (error) throw new Error("Não foi possível abrir a foto.");
    return signed.signedUrl;
  });
