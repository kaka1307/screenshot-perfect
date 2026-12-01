# Project memory

## Product intent & audience

- Seven Tattoo studio website and management system (Portuguese/Brazil).
- Public site for clients to explore artists, styles, portfolio, reviews, polls, and book tattoo appointments.
- Admin panel for studio staff to manage reservations, artists, schedules, portfolio, reviews, and site settings.
- Audience: tattoo clients booking appointments; studio administrators managing operations.

## Brand personality & voice

- Tagline: "SEVEN TATTOO — Sua pele. Sua história. Nossa arte."
- Portuguese language throughout.
- Identity blends artistic elegance with functional clarity.

## Visual design & UX direction

- Typography: Barlow Condensed, Cormorant Garamond, DM Sans.
- 5 real studio photos in project assets.
- Planned (not yet implemented) theme update: black and purple palette.
- Public pages: Home, Sobre, Artistas (with individual pages), Estilos (with individual pages), Portfólio, Avaliações, Enquete, booking lookup by code + email.
- Admin at `/admin` with email/password login; role-gated by admin role in database.
- Booking flow: artist + style selection → time slots from business hours → form with validation (WhatsApp, email, idea, size, body region, privacy consent, legal age) → optional reference image upload (real file-type check, 5 MB max) → receipt code `ST-XXXXXX`.
- Admin features: confirm/reschedule/cancel/complete reservations, internal notes, event history, reference photo download; manage artists, styles, hours, schedule blocks, portfolio, reviews, site config (WhatsApp, address, Instagram, booking rules).

## Decisions, constraints & rationale

- Framework: Vite + React.
- Backend: Supabase with 5 migrations creating tables (estilos, artistas, horários, bloqueios, reservas, histórico, portfólio, avaliações, configurações), security functions, row-level security on all tables, private storage buckets for studio photos and client references.
- Seed data: 9 tattoo styles, 5 initial schedule blocks.
- Server-side protections: hourly attempt limits, double-booking prevention, initial schedule blocks registered.
- Admin access gated by database admin role — login alone is insufficient.
- Automated tests included.

## Open questions & assumptions

- First administrator authorization still pending (per roadmap); no admin access until done.
- No "SEVEN" artist with real operating hours registered yet; booking has no slots to offer without this.
- December roadmap items incomplete: black/purple theme, second admin, Dark and Suminagashi styles, self-managed artist schedules.
- Supabase project credentials/connection assumed configured but not verified this turn.