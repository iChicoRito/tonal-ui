# Execution Plan: Redesign All 19 Admin Panel Modal Views

## Step 0 — Pre-edit requirements (skills + project rules)
1. Read `C:\Users\marka\.gemini\config\skills\impeccable\reference\craft-floor.md` before making any UI edits (required by `impeccable` skill).
2. Save the approved plan to `D:\Personal Files\Projects\WebApps\tonal-ui-sounds-admin\.agents\plan\2026-12-18-admin-modals-redesign.md` before editing any source files (required by `.claude/rules/plan-before-bigger-tasks.md`).

---

## Design Direction & Guardrails (`unslop` + `impeccable` Operate Mode)
- **Character:** Calm, exact, studio-instrument. Quiet neutral chrome (`bg-popover` dialog, `bg-muted/20`–`bg-muted/35` recessed property/form surfaces, 1px hairlines), three text roles (`text-foreground`, `text-muted-foreground`, `text-muted-foreground/75`), sentence-case labels everywhere (no uppercase tracked labels), weights 400–600, `tabular-nums` on all numbers/dates/IDs, nested radii (`rounded-xl` dialog / `rounded-lg` inner cards / `rounded-md` controls), `transition-colors` only (no `transition-all`, no decorative `animate-pulse`).
- **3-Tier Width Scale:**
  - `sm`: `sm:max-w-md` (448px) — Confirm, Account menu, Visible columns
  - `md`: `sm:max-w-xl` (576px) — Invite admin, Admin detail, New job, Job detail, Alert, Subscription, License, Team, Global search (`sm:max-w-lg`)
  - `lg`: `sm:max-w-2xl` (672px) — User detail, Order detail, Sound detail, Support ticket, Tier category editor (`md`), Tier review, Audit detail
- **Anatomy:**
  - Header: optional `eyebrow` (`text-xs font-medium text-muted-foreground`) → Title row (`text-lg font-semibold tracking-tight` + max 2–3 primary status badges) → single `description` line (`text-sm text-muted-foreground`).
  - Body: `px-6 py-5`, `space-y-6` between sections, `gap-3` inside sections. Clear visual contrast between read-only `Facts` (framed property card), interactive forms (`Section surface`), lists/timelines, and `Danger zone`.
  - Footer: `bg-muted/35 border-t px-6 py-3.5`, secondary actions before primary action, optional left-aligned status counter (`sm:mr-auto`).

---

## Step 1 — Shared Modal Primitives
### File: `admin/src/components/ui/dialog.tsx`
- In `DialogOverlay`: change `bg-black/10` to `bg-black/40` so modals clearly detach from dense admin tables.
- In `DialogContent`: update close button classes from `absolute top-2 right-2` to `absolute top-3.5 right-3.5` so it aligns optically with modal headers and never crowds titles.

### File: `admin/src/shared.tsx`
1. **`Detail`**:
   - Extend props: `size?: "sm" | "md" | "lg"` (default `"lg"`), `eyebrow?: ReactNode`.
   - Width map: `sm: "sm:max-w-md"`, `md: "sm:max-w-xl"`, `lg: "sm:max-w-2xl"`.
   - `DialogContent`: `className={cn("flex max-h-[min(88dvh,56rem)] flex-col gap-0 overflow-hidden rounded-xl p-0", widthClass)}`.
   - `DialogHeader`: `className="gap-1.5 border-b px-6 pt-5 pb-4 pr-14"`. Render `eyebrow` above the title row if provided (`<div className="text-xs font-medium text-muted-foreground">{eyebrow}</div>`).
   - Scroll body wrapper: `<div className="grid gap-6 px-6 py-5 wrap-anywhere">{children}</div>`.
   - `DialogFooter`: `className="mx-0 mb-0 rounded-b-xl border-t bg-muted/35 px-6 py-3.5 sm:items-center"`.
2. **`Section`**:
   - Extend props: `action?: ReactNode`, `surface?: boolean`.
   - Structure: header row with `h3` (`text-sm font-semibold text-foreground`, or `text-destructive` when `tone === "danger"`), optional `hint` (`text-xs text-muted-foreground tabular-nums`) and/or `action` on the right; optional `note` (`text-xs text-muted-foreground`) below the header.
   - When `surface` is true (and not `tone === "danger"`), wrap `{children}` in `<div className="grid gap-4 rounded-lg border bg-muted/20 p-4">{children}</div>`.
   - When `tone === "danger"`, keep the tinted container `rounded-lg border border-destructive/25 bg-destructive/[0.04] p-4`.
3. **`Facts`**:
   - Render `<dl className="divide-y divide-border/60 overflow-hidden rounded-lg border bg-muted/20 text-sm">`.
   - Each row: `<div key={i} className="grid gap-0.5 px-3.5 py-2.5 sm:grid-cols-[9.5rem_minmax(0,1fr)] sm:items-baseline sm:gap-4">` with `<dt className="text-xs font-medium text-muted-foreground">{label}</dt>` and `<dd className="min-w-0 text-sm text-foreground tabular-nums">{value ?? "—"}</dd>`.
4. **`Field`** (new exported helper):
   - `export function Field({ label, hint, htmlFor, className, children }: { label: ReactNode; hint?: ReactNode; htmlFor?: string; className?: string; children: ReactNode })`
   - Renders a `<label>` (when `!htmlFor`) or `<div>` + `<label htmlFor={htmlFor}>` with `className={cn("grid gap-1.5 text-xs font-medium text-muted-foreground", className)}`, rendering the label row (+ optional right-aligned `hint`) and `{children}` below.
5. **`Timeline`**:
   - Preserve `<ol>` and `<li>` elements (E2E uses `getByRole("listitem")`).
   - Render a clean bordered list or quiet left-rail timeline: `<ol className="relative grid gap-3 border-l border-border/80 pl-4 ml-1.5 text-sm">` with a small neutral dot (`size-2 rounded-full bg-muted-foreground/40 ring-4 ring-popover` positioned on the rail) for each `<li>`, showing date in `text-xs text-muted-foreground tabular-nums` and text in `text-sm text-foreground`.
6. **Visible Columns modal (`choosing` inside `Grid` in `shared.tsx`)**:
   - Use `DialogContent className="gap-0 overflow-hidden rounded-xl p-0 sm:max-w-md"`.
   - `DialogHeader className="gap-1 border-b px-6 pt-5 pb-4 pr-14"`: `<DialogTitle>Visible columns</DialogTitle>` and `<DialogDescription>{visible.length} of {keys.length} columns shown</DialogDescription>`.
   - Body (`px-6 py-4`): `<div className="divide-y overflow-hidden rounded-lg border bg-muted/15">` where each column is a `<label className="flex cursor-pointer items-center gap-3 px-3.5 py-2.5 text-sm transition-colors hover:bg-muted/50">`.
   - `DialogFooter className="mx-0 mb-0 rounded-b-xl border-t bg-muted/35 px-6 py-3"`: `<Button onClick={() => choose(false)}>Done</Button>`.

---

## Step 2 — Utility & Chrome Modals
### File: `admin/src/console.tsx` (`Confirm`)
- Identify destructive actions: `const destructive = action === reset || /delete|ban|revoke|remove|cancel|suspend|downgrade/i.test(action)`.
- Use `DialogContent className="gap-0 overflow-hidden rounded-xl p-0 sm:max-w-md"`.
- `DialogHeader className="gap-2 border-b px-6 pt-5 pb-4 pr-14"`:
  - Small icon badge (`TriangleAlert` in destructive tint when `destructive`, else `ShieldAlert` or `AlertCircle` in muted tint) + `<DialogTitle className="text-base font-semibold">{action}</DialogTitle>`.
  - `<DialogDescription className="break-words">` showing the reset warning for `reset`, or `Target: ` + `<code className="rounded bg-muted px-1.5 py-0.5 font-mono text-xs text-foreground">{id}</code>` otherwise.
- Form wraps body + footer:
  - Body (`grid gap-4 px-6 py-5`):
    - When `action !== reset`: `<Field label="Reason"><Input required name="reason" pattern=".*\S.*" placeholder="Why is this change needed?" /></Field>` — **CRITICAL E2E**: accessible label MUST be exact `"Reason"`.
    - When `word`: `<Field label={`Type ${word}`}><Input required autoComplete="off" name="confirmation" pattern={word} placeholder={word} /></Field>` — **CRITICAL E2E**: accessible label MUST match `"Type RESET"` / `"Type PUBLISH"`.
  - `DialogFooter className="mx-0 mb-0 rounded-b-xl border-t bg-muted/35 px-6 py-3.5"`:
    - `Cancel` (`variant="outline"`) + `Confirm` (`variant={destructive ? "destructive" : "default"}`). **CRITICAL E2E**: button name exact `"Confirm"`.

### File: `admin/src/navigation.tsx` (`menu === "search"` and `menu === "account"`)
- Use conditional `className` on `DialogContent`:
  - `menu === "search"`: `gap-0 overflow-hidden rounded-xl p-0 sm:max-w-lg`
    - `<DialogTitle className="sr-only">Search</DialogTitle>`
    - Top search bar (`flex items-center gap-2.5 border-b px-4 py-3 pr-12`): `<Search className="size-4 shrink-0 text-muted-foreground" />` + `<Input autoFocus placeholder="Email, order ID or sound" className="h-8 border-0 bg-transparent px-0 shadow-none focus-visible:ring-0" ... />` (**CRITICAL E2E**: exact placeholder `"Email, order ID or sound"`).
    - Results scroll container (`max-h-[55dvh] overflow-auto p-2`):
      - When `!q`: quiet centered prompt (`Type an email, order ID, or sound key to jump directly to a record`).
      - When `results.length > 0`: rows with consistent `px-3 py-2 rounded-lg transition-colors hover:bg-muted`, fixed-width subtle category badge (`rounded-md bg-muted px-2 py-0.5 text-xs font-medium capitalize text-muted-foreground`), truncated `r.text`, and right-aligned subtle `ChevronRight` icon.
      - When `q && !results.length`: `<EmptyState icon={SearchX} title="No matching records" className="border-0 py-10">Try an email, order ID or sound key.</EmptyState>`.
  - `menu === "account"`: `gap-0 overflow-hidden rounded-xl p-0 sm:max-w-md`
    - `DialogHeader className="border-b px-6 pt-5 pb-4 pr-14"`: avatar initials circle + `<DialogTitle className="text-base font-semibold truncate">{actor.email}</DialogTitle>` + `<DialogDescription className="flex flex-wrap items-center gap-1.5 pt-1">` with quiet role/env/Mock data badges.
    - Body (`grid gap-5 px-6 py-5`):
      - When `development`: `<Section title="Workspace" surface><Field label="Service simulation"><Choice label="Service simulation" ... className="w-full" /></Field></Section>` (**CRITICAL E2E**: `aria-label="Service simulation"` preserved).
      - When `actor.role === "Owner"`: `<Section title="Reset demo" tone="danger" note="Restore all seeded customers, orders, tiers, and audit history."><Button variant="destructive" size="sm" className="justify-self-start" ...>Reset demo</Button></Section>` (**CRITICAL E2E**: button `"Reset demo"` preserved).

---

## Step 3 — Customer Modals (`admin/src/customers.tsx`)
1. **User Detail (`page === "users"`, `size="lg"`)**:
   - `eyebrow={<>Customer · <span className="font-mono">{id}</span></>}`, `title={u.name}`, `description={u.email}`, `badges` = `u.plan` + `u.status`.
   - Tabs: keep exact tab labels `"Overview"`, `"Orders"`, `"Downloads"`, `"Sign-ins"`, `"Support"`, `"Notes"`, `"Activity"`.
   - `Overview` tab:
     - `Section title="Access"` → framed `Facts` card (Source, Expires, License key, Team).
     - `Section title="Change plan" surface` → 2-column grid of `<Field>` controls (`Plan`, `Grant type`, conditional `Expiry`), right-aligned `Grant access` button; if `u.plan === "Premium"`, hairline `border-t pt-4` with `<Field label="Extend current expiry">` wrapping `Extend`.
     - `Section title="Account" hint={plural(u.sessions, "active session")} surface` → action buttons + simulated email note.
     - `Section title="Danger zone" tone="danger" note="These take effect right away."` → destructive actions.
   - `Notes` tab: wrap `<Textarea>` + right-aligned `Add note` button in a quiet composer card (`grid gap-3 rounded-lg border bg-muted/20 p-3.5`), followed by `<History rows={u.notes} />`.
   - `Orders`, `Downloads`, `Sign-ins`, `Support`, `Activity`: clean framed lists (`bg-card/50`) and upgraded `Timeline`.
2. **Team Detail (`page === "teams"`, `size="md"`)**:
   - `eyebrow="Team"`, `title={t.id}`, `description={"Owned by " + t.owner + " · created " + when(t.created)}`.
   - `Section title="Members" hint={t.seats + " seats used"}` → framed list. **CRITICAL E2E**: keep `<Badge value={m.userId === t.ownerId ? "Owner" : ...} />` inside a child `<div>` whose grandparent (`../..`, i.e., `<li>` or member wrapper `<div>`) contains the member email so `detail.getByText("Owner", { exact: true }).locator("../..")` still contains `"asha.hall@example.test"`!
   - `Section title="Invite member" surface` → email input + `Invite member` button (or seat limit message).
3. **License Key Detail (`page === "licenses"`, `size="md"`)**:
   - `eyebrow="License key"`, `title={<span className="font-mono">{k.key}</span>}`, `description={<>Issued to {link(k.userId)}</>}`, `badges` = `plan` + `status`.
   - `Section title="Key"` → framed `Facts` (`Created`, conditional `Revoked on` — **CRITICAL E2E**: keep `"Revoked on"` so `getByText("Revoked ", { exact: false })` matches).
   - `Section title="Devices" hint={plural(k.devices, "device")}` → upgraded `Timeline`.
4. **Subscription Detail (`page === "subscriptions"`, `size="md"`)**:
   - `eyebrow="Subscription"`, `title={s.id}`, `description={<>Billed to {link(s.userId)}</>}`, `badges` = `Premium` + `s.status`.
   - `Section title="Billing period"` → framed `Facts`.
   - `Section title="Renewal" surface` → renewal toggle button + divider + labeled `Extend` control.
5. **Order Detail (`page === "orders"`, `size="lg"`)**:
   - `eyebrow="Order"`, `title={o.id}`, `description={admin ? <>{link(o.userId)} · {when(o.date)}</> : undefined}`, `badges` = `plan` + `status`.
   - `Section title="Summary"`: crisp receipt ledger card (`rounded-lg border bg-card overflow-hidden text-sm tabular-nums` with body rows + `bg-muted/30 border-t px-4 py-3 font-semibold` total row) + compact `Facts` for `Reference` and `Receipt sent`.
   - `Section title="Provider events"` → upgraded `Timeline`.
   - `Section title="Mock provider dashboard"` (when `provider`) → framed `Facts`.
   - `Section title="Refund" surface` → note + `<form id="refund">` with visible `<label htmlFor="amount">` (`Refund amount (USD) · ${balance} remaining`) (**CRITICAL E2E**: `getByLabel(/Refund amount/)` and footer submit button `"Refund"`).

---

## Step 4 — Library Modals (`admin/src/library.tsx`)
1. **Sound Detail (`Sounds`, `size="lg"`)**:
   - `eyebrow={<>Sound · {s.category}</>}`, `title={s.name}`, `description={<code className="font-mono text-xs">{id}</code>}`, `badges` = `plan`, `status`, `visibility`.
   - `Section title="Preview"`: framed studio audio strip (`rounded-lg border bg-muted/20 p-3.5`) containing `Play preview / Play sample` button + `<audio controls>` + fallback/error line.
   - `Section title="Details" surface`: `<form id="sound-details">` using `<Field>` for `Sound name`, `Description`, `Use case` (**CRITICAL E2E**: exact labels `"Sound name"`, `"Description"`, `"Use case"`).
   - `Section title="Downloads" hint={"Last 6 weeks · " + downloads.length + " total"}`: framed chart card (`rounded-lg border bg-card/50 p-3.5`).
   - `Section title="Render history"`: framed interactive list.
   - Footer: `Hide sound / Make visible`, `Re-render`, `Save details`.
2. **Tier Category Editor (`TierManager`, `active`, `size="md"`)**:
   - `eyebrow={active.group}`, `title={active.label}`, `badges={<Badge value={premium ? "Premium" : "Ultra"} />}`.
   - `Section title="Category plan"`: compact horizontal setting card (`flex flex-wrap items-center justify-between gap-3 rounded-lg border bg-muted/20 px-4 py-3`) with description on left and `Choice label="Category plan"` on right (**CRITICAL E2E**: `aria-label="Category plan"`).
   - `Section title="Free sounds" note="Checked sounds are free for everyone."`: framed checklist with clean 40px rows and monospace keys.
   - Footer: `{tiers.free.length} / 150 free` (`sm:order-first sm:mr-auto tabular-nums`) + `Done` button (**CRITICAL E2E**: exact text `"149 / 150 free"`, `"151 / 150 free"`, button `"Done"`).
3. **Tier Review Changes (`TierManager`, `open === "review"`, `size="lg"`)**:
   - `eyebrow="Tier publishing"`, `title="Review changes"`, `description` preserving `"Only Owners can publish."` / `"Publishing updates what every visitor can download."`.
   - `Section title="Totals"`: compact 3-column summary strip (`grid gap-2.5 sm:grid-cols-3`) displaying Free (`tiers.free.length` + `/ 150`), Premium (`count(...)` + `X categories`), Ultra (`count(...)` + `+ X keyboard`) with `tabular-nums` (**CRITICAL E2E**: `getByText("1,800", { exact: true })` must still match!).
   - `Section title="Changes"`: structured diff list inside a framed card (`divide-y rounded-lg border bg-muted/20`) showing each diff label + clean inline chips (`rounded-md border bg-background px-2 py-0.5 text-xs`) or muted `"None"`.
   - Validation callout when `!valid`: `rounded-lg border border-destructive/25 bg-destructive/[0.06] px-3.5 py-2.5 text-sm text-destructive`.
4. **New Render Job (`Jobs`, `id === "new"`, `size="md"`)**:
   - `eyebrow="Render jobs"`, `title="New job"`, `description="Render previews, takes or loops for the chosen sounds."`.
   - `<form id="new-job" className="grid gap-4 rounded-lg border bg-muted/20 p-4 sm:grid-cols-2">` with `<Field>` wrappers for `Scope`, `Render type`, `Category`, `Sound`.
   - Footer: `Cancel` (`outline`, `onClick={close}`) + `Start job` (`type="submit" form="new-job"`).
5. **Render Job Detail (`Jobs`, `job`, `size="md"`)**:
   - `eyebrow="Render job"`, `title={job.id}`, `description={job.scope + " · " + job.type}`, `badges={<Badge value={job.status} />}`.
   - `Section title="Progress"`: framed progress header (`rounded-lg border bg-muted/20 p-4 grid gap-2.5`) with percentage readout + `<Progress>`, followed by framed `Facts`.
   - `Section title="Failed sounds"`: destructive-tinted framed list (`divide-y rounded-lg border border-destructive/25 bg-destructive/[0.04]`).

---

## Step 5 — Insights, Support & Staff Modals
### File: `admin/src/insights.tsx` (`Alerts`)
- `Detail size="md" eyebrow="Download alert" title={alert.type} description={"Detected " + when(alert.date)} badges={<Badge value={alert.status} />}`.
- `Section title="Alert"` → framed callout (`rounded-lg border bg-muted/20 px-4 py-3 text-sm`) showing `alert.details`.
- `Section title="Account"` → framed `Facts` (Email link, Status badge) + quiet action row for `Suspend user` (when `user.status === "active"`).
- Footer: `Mark reviewed` primary button when `alert.status === "new"`.

### File: `admin/src/inbox.tsx` (`Inbox`)
- `Detail size="lg" eyebrow={<>Support ticket · <span className="font-mono">{ticket.id}</span></>} title={ticket.subject} description={"Last update " + when(ticket.updated)} badges={<><Badge value={ticket.status} />{ticket.priority && <Badge value="priority" />}</>}` (tags moved out of header into Triage!).
- `Section title="Customer"` → framed `Facts` (Email link, Plan, Expires) + compact `Recent orders` sub-block.
- `Section title="Triage" surface` → 2-column `<Field>` grid (`Assigned to`, `Status`), existing `ticket.tags` rendered cleanly as a quiet tag row, plus the `Add tag` inline form.
- `Section title="Conversation" hint={plural(ticket.messages.length, "message")}` → crisp `<article>` message cards (preserve `<article>` for E2E `page.locator("article")`), with internal notes clearly styled (`border-amber-500/35 bg-amber-500/[0.08]`) + `<Textarea aria-label="Message body" ... />`.
- Footer: `Add internal note` (`outline`) + `Send reply` (primary).

### File: `admin/src/staff.tsx` (`Audit`, `Invite`, `Admin Detail`)
1. **Audit Detail (`page === "audit"`, `size="lg"`)**:
   - `eyebrow={<>Audit log · <span className="font-mono">{item.id}</span></>}`, `title={item.action}`, `description={item.admin + " · " + when(item.time)}`.
   - `Section title="Details"` → framed `Facts` (`Target`, `Reason`).
   - `Section title="Change"` → 2-column grid of bordered diff cards (`overflow-hidden rounded-lg border bg-muted/20`) with header bars (`border-b bg-muted/40 px-3 py-1.5 text-xs font-medium text-muted-foreground capitalize`) and scrollable monospace `<pre className="p-3 text-xs leading-relaxed whitespace-pre-wrap wrap-anywhere">`.
2. **Invite Admin (`id === "invite"`, `size="md"`)**:
   - `eyebrow="Admin access"`, `title="Invite admin"`, `description="Invitation only. Access begins after simulated two-step setup."`.
   - Framed `<form id="invite" className="grid gap-4 rounded-lg border bg-muted/20 p-4">` with `<Field>` rows (`Email` with `aria-label="Admin email"`, `Role`).
   - Footer: `Cancel` (`outline`, `onClick={close}`) + `Send invitation` (`type="submit" form="invite"`).
3. **Admin Account Detail (`selected`, `size="md"`)**:
   - `eyebrow="Admin account"`, `title={selected.email}`, `description={selected.role + " · last sign-in " + (selected.lastLogin ? when(selected.lastLogin) : "never")}`, `badges` = `selected.login` + `selected.session`.
   - `Section title="Two-step login" surface` → exact status copy (`"Two-step login enabled. It is required at every sign-in."` / `"Access blocked until two-step login is set up."`) + `Simulate setup` button when pending.
   - `Section title="Role" surface` → read-only text with note when `selected.id === actor.id`, otherwise labeled `Role` `<Choice>`.
   - `Section title="Danger zone" tone="danger" note="These take effect right away."` → `Force sign-out` + `Remove admin`.

---

## Step 6 — Verification & Walkthrough
1. In `admin/`, run:
   - `npm run build` (must pass `tsc --noEmit` and `next build` with 0 errors)
   - `npm run test:e2e` (all Playwright specs must pass)
2. Start the built server or use Playwright to capture screenshots of representative modals (light + dark mode, desktop 1280px + mobile 375px) into the scratch folder (`C:\Users\marka\.gemini\antigravity-cli\brain\a74704f9-81d0-4512-a806-d72499b92519\scratch\`), inspect them visually with `read_file` against the `unslop` checklist and `impeccable` squint test, fix any optical flaws, and re-run `npm run build` + `npm run test:e2e` if any edits were made.
3. Write `C:\Users\marka\.gemini\antigravity-cli\brain\a74704f9-81d0-4512-a806-d72499b92519\walkthrough.md` summarizing changes, verification results, and embedding representative screenshots copied into the artifact directory.

---

## Re-plan If
- Any Playwright E2E test fails due to a DOM traversal or accessible-name mismatch that cannot be cleanly fixed while keeping the planned hierarchy.
- Glaze UI `DialogContent` / `ScrollArea` / `Select` styles cause clipping or horizontal overflow on 375px mobile viewports.
