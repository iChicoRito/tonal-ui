# Admin panel

The staff demo runs as an independent Next.js app in `admin/`. See [setup](../guides/setup.md) and [testing](../guides/testing.md). The public website has no link or route to it. Keep the demo local. It starts as Owner, uses fictional accounts, and has no authentication or server-side authorization.

## Data flow

The shell loads a typed session from `admin/src/service.ts`. The service seeds users, payments, sound metadata, downloads, tickets, admins and audit history on the first visit. The mock uses a single snapshot in IndexedDB (`tonal-admin-v1`) per browser origin. Tables filter, sort, paginate and export the visible columns of the allowed records. CSV export uses selected rows when available and all filtered rows otherwise. Opening a record shows its details in a modal dialog (`Detail` in `admin/src/shared.tsx`): a header with the title, a meta line and status badges; a scrolling body split into `Section`s with `Facts` key/value lists; and a footer for the main actions. Destructive actions sit in a separate "Danger zone" section. Dates are picked with the Glaze calendar (`DatePicker`, built on `react-day-picker`). All controls (select, checkbox, textarea, calendar, scroll area, empty and loading states) are Glaze UI components copied into `admin/src/components/ui/`.

Each action checks the simulated role, validates confirmation, applies the domain operation and writes its audit entry in one transaction. The UI receives refreshed totals and a role-specific view. Audit entries include actor, time, target, reason and before/after details. The Owner can reset the whole demo from the account menu. This also replaces its audit history.

- Owner can manage administrators, delete accounts and publish tiers. Admin can prepare drafts.
- Support sees limited order information, masked keys and read-only teams and sounds. Support can help with sign-in, add customer notes, and work tickets.
- Two-step setup and sign-out are simulated. Keep at least one eligible staff account per role so the development switcher works.
- Five Ultra seats include the owner and pending invitations. A partial refund leaves access in place. Completing the refund of the current purchase revokes its access and associated keys.

## Sound data

Run `npm run catalog` in `admin/` to refresh the checked-in snapshot when the source catalog changes. The external [exporter](../../scripts/export-admin-catalog.mjs) requires the private library locally. It joins canonical keys to all 2,700 preview IDs, checks 63 categories of 50 and exports only display metadata. Verify category labels and plan assignments against the public catalog and production brief when adding categories.

The initial 37 Premium categories contain 1,850 sounds. Free access overlaps categories. The current 150 keys include 64 outside those 37 categories. Publishing can change the Premium total, requires exactly 150 unique free sounds and keeps keyboards Ultra-only. Changes in the demo never write to public files.

Audio uses the public site's existing access check. Configure `NEXT_PUBLIC_WEB_ORIGIN` when that app runs elsewhere. A missing or denied clip falls back to a labeled sample. Render jobs simulate progress and errors locally.

## Phase 2

Replace the mock session and action services with authenticated reads and writes. Enforce permissions, two-step login, session expiry and immutable audit history on the server. Move paging and filtering to the backend for larger datasets. Replace the demo preview URLs with signed links. Provider events, email delivery, real jobs, file storage and deployment remain outside Phase 1.
