<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.

## What Lovable manages

Rules outside this block are the project's own. Change the pieces below in
Lovable, not by hand. With the [Lovable MCP](https://mcp.lovable.dev)
connected, `send_message` asks Lovable to do it; otherwise ask the user to
use the editor.

- **Database.** Do not add or edit `supabase/migrations/` or `drizzle/`.
  Ask Lovable to change the schema.
- **Generated files.** Do not edit a file whose header says it is automatically
  generated.
- **AI gateway.** Keep model calls on Lovable's gateway, and keep
  `LOVABLE_API_KEY` out of browser code.
- **Connectors.** Lovable provides native connectors. `list_connectors` shows
  which are enabled; `add_connector` only returns the dashboard link. When a
  connector is enabled, calls go through the connector gateway and need
  `LOVABLE_API_KEY`. When Lovable does not provide one, users can bring their
  own key and store it in Secrets.
- **Secrets.** Lovable manages them. Do not put secret values in the repo.
<!-- LOVABLE:END -->

## Application architecture
- Transfer the JSON-only Query cache through router SSR hooks as a JSON string and parse before hydration; this satisfies Router serialization checks without casts or sharing request caches.
- Public content is loaded through shared Query options and an RLS-scoped server read; this keeps SSR metadata and public projections safe.
- Booking writes and lookups use validated server functions with hourly request limits and private reference uploads; customer rows are never exposed to anonymous Data API access.
- All schedule writes acquire the same transaction advisory lock, and bookings have an overlap exclusion constraint; this prevents concurrency conflicts across reservations, blocks and availability edits.
- Administrative server functions verify a user_roles row using the authenticated client before any operation; sign-in alone never grants privileges.
- Studio photos are stored in a private bucket and public content reads sign only already-public row paths; this respects workspace restrictions on public buckets.
