import { z } from "zod";
export const bookingSchema = z.object({
  style_id: z.string().uuid(),
  artist_id: z.string().uuid(),
  starts_at: z.string().datetime({ offset: true }),
  name: z.string().trim().min(2).max(120),
  whatsapp: z.string().regex(/^\d{10,15}$/),
  email: z.string().trim().email().max(254),
  idea: z.string().trim().min(5).max(4000),
  size: z.string().min(1).max(100),
  body_area: z.string().min(1).max(100),
  privacy_accepted: z.literal(true),
  adult_confirmed: z.literal(true),
  quiz_answers: z.record(z.string(), z.string().max(500)).default({}),
  reference: z
    .object({
      base64: z.string().max(7000000),
      type: z.enum(["image/jpeg", "image/png", "image/webp"]),
    })
    .optional(),
});
export type BookingInput = z.infer<typeof bookingSchema>;
export type Receipt = {
  code: string;
  name: string;
  status: string;
  starts_at: string;
  ends_at: string;
  style: string;
  artist: string;
  hold_until: string;
};
export const saoDate = (date: Date | string) =>
  new Intl.DateTimeFormat("en-CA", {
    timeZone: "America/Sao_Paulo",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date(date));
export const displayDate = (date: string) =>
  new Intl.DateTimeFormat("pt-BR", {
    timeZone: "America/Sao_Paulo",
    dateStyle: "long",
    timeStyle: "short",
  }).format(new Date(date));
export const statuses: Record<string, string> = {
  pendente: "Pendente",
  confirmado: "Confirmado",
  cancelado: "Cancelado",
  concluido: "Concluído",
};
export const whatsappLink = (
  number: string,
  message = "Olá! Vim pelo site da Seven Tattoo e gostaria de conversar sobre minha tatuagem.",
) => `https://wa.me/${number.replace(/\D/g, "")}?text=${encodeURIComponent(message)}`;
