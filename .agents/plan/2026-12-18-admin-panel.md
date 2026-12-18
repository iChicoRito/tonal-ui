# tonal/ui Admin Panel — Phase 1 Implementation Plan

## 1. Goal

Implement all **14 Launch modules** and **8 Coming Soon pages** from `prompts/PRE-DEVELOPMENT.md` as a separate, fully interactive frontend using mock data.

Create a standalone Next.js application in `admin/`, alongside the existing `web/` application.

| Application | Local address |
|---|---|
| Public website | `http://localhost:3000` |
| Admin panel | `http://localhost:3001` |

Preserve existing public website functionality and all current uncommitted work. Backend implementation remains Phase 2.

## 2. Architecture and design

- Use Next.js 16, React 19, TypeScript and Tailwind CSS 4.
- Match the existing Glaze UI components, Manrope, Geist Mono and Lucide icons.
- Adapt the local Glaze UI `dashboard-01` template, sidebar, tables and charts.
- Support light and dark themes, collapsible navigation and mobile drawers.
- Use gray Free badges, gold Premium badges and blue Ultra badges.

Build shared components for searchable tables, filtering, sorting, pagination, column visibility, bulk actions, CSV exports, charts, detail drawers, confirmation dialogs, permissions, notifications and preview playback.

Every screen must support loading, empty, error and retry states.

## 3. Implementation sequence

| Step | Module | Deliverables |
|---|---|---|
| 1 | Foundation | Standalone application, sidebar, top bar, global search, environment badge, themes and admin menu |
| 2 | Shared components | Reusable tables, filters, charts, dialogs, drawers, badges and feedback states |
| 3 | Mock services | Typed service functions, connected mock records, browser persistence and simulated delays and errors |
| 4 | Dashboard | Revenue, subscriptions, signups, conversion, charts, popular sounds and recent activity |
| 5 | Users | Search, filters, seven detail tabs, account management and internal notes |
| 6 | Plans and access | Grant, extend, upgrade and downgrade access with reasons |
| 7 | Billing | Orders, payment details, refunds, subscriptions, renewals and license management |
| 8 | Sound library | All 3,150 sounds, filters, previews, metadata editing and visibility controls |
| 9 | Tier manager | Category assignments, free sound selection, drafts, change comparison and publishing |
| 10 | Render jobs | Simulated job creation, progress, cancellation, failures and retries |
| 11 | Team seats | Membership, invitations, removal and ownership transfers |
| 12 | Downloads and usage | Usage charts, rankings, suspicious activity and alert resolution |
| 13 | Support inbox | Conversations, replies, assignments, tags, internal notes and Ultra priority |
| 14 | Administration | Admin accounts, simulated two-step login requirements, role switching and read-only audit history |
| 15 | Future modules | Eight properly routed Coming Soon pages listed in the brief |

Implement every field, filter, detail view and action specified in section 6.

## 4. Data and business rules

**Service layer**

- Define typed records and asynchronous service functions matching sections 8 and 9.
- Generate approximately 500 fictional users and 1,000 connected orders, including realistic subscription and payment histories.
- Persist mock changes in browser storage with a confirmed reset option.
- Keep mock data access inside the service layer so Phase 2 can replace its implementation.
- Record every successful mutation in the audit log, including the administrator, timestamp, reason and before/after values.

**Sound catalog**

- Create a separate metadata export script outside both applications.
- Export real sound keys, names, descriptions, use cases, categories and preview identifiers without including recipes or engine code.
- Use existing server-gated MP3 previews when available. Provide clearly labeled sample audio for unavailable or restricted previews.
- Keep admin edits isolated from the public catalog.

| Tier | Initial configuration |
|---|---|
| Free | Exactly 150 existing free keys |
| Premium | 37 categories containing 1,850 sounds |
| Ultra | 3,000 main sounds plus 150 keyboard sounds |

Calculate totals dynamically from actual catalog data. Keep keyboards Ultra-only.

**Confirmed business decisions**

- Support can see order IDs, plans and payment statuses. Hide financial amounts everywhere, including exports.
- Five team seats include the owner and pending invitations.
- Partial refunds preserve access until the order is fully refunded.
- Premium category totals can change. Show the resulting totals before publishing.
- Publishing requires exactly 150 free sounds.
- Admins can prepare tier drafts. Only Owners can publish.
- Mock changes survive browser refreshes.

Apply the complete permissions matrix from section 7 to navigation, direct routes, service actions and displayed data. Default to Owner with a development-only role switcher.

## 5. Verification and delivery

- Test each Launch module through its complete mock workflow.
- Verify role restrictions, including direct navigation and financial information visibility.
- Test catalog counts, tier publishing at 149, 150 and 151 free sounds, and changing Premium totals.
- Test refunds, license reissuance, team capacity, audit history, persistence and reset.
- Verify preview playback and fallback behavior. Scan the admin build for recipe code and source maps.
- Test desktop and mobile layouts in Chrome, Edge, Firefox and WebKit. Report native Safari verification separately.
- Run production builds, Playwright tests and the existing public website regression checks.
- Update architecture documentation, setup instructions, testing guides and the knowledge graph.

Use the project's execution, test-driven development, UI design and verification skills throughout implementation.

**Implementation status:** Planning is complete. No files have been changed in Plan Mode. Save this plan verbatim to `.agents/plan/2026-12-18-admin-panel.md` before the first implementation change.

No real payments, emails, authentication, rendering jobs, database, backend services or deployment are included in Phase 1.
