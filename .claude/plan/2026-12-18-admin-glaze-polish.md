# Admin panel: use real Glaze UI components

Goal: replace hand-rolled/native controls in `admin/` with Glaze UI components.

## Changes

1. Copy verbatim from `glazeui-template/src/components/ui` into `admin/src/components/ui`:
   `select.tsx`, `scroll-area.tsx`, `empty.tsx`, `checkbox.tsx`, `textarea.tsx`, `progress.tsx`, `kbd.tsx`.
2. `admin/src/shared.tsx`
   - `Detail`: Sheet -> Dialog (modal). Header + `ScrollArea` body.
   - New `Choice` helper: thin wrapper over Glaze `Select` for string option lists (used by every former `<select>`).
   - New `EmptyState` helper: thin wrapper over Glaze `Empty` parts.
   - `Grid`: filters / rows-per-page -> `Choice`; date inputs -> `Input`; checkboxes -> `Checkbox`; "No results" -> `EmptyState`.
3. `admin/src/navigation.tsx`: sidebar groups inside `ScrollArea`; role + simulation selects -> `Choice`; Ctrl K -> `Kbd`; search "no match" -> `EmptyState`.
4. `admin/src/console.tsx`: loading -> full-page `Skeleton` layout (sidebar, header, title, stats, table); error, "Coming soon" and Empty mode -> `EmptyState`.
5. Screens (`customers.tsx`, `inbox.tsx`, `library.tsx`, `insights.tsx`, `staff.tsx`): `<select>` -> `Choice`, `<textarea>` -> `Textarea`, checkbox -> `Checkbox`, `<progress>` -> `Progress`, plain "No ... yet" text -> `EmptyState`.
6. `admin/e2e/*`: `selectOption` no longer works on Glaze Select; add a small `pick()` helper (click trigger, click option).
7. Docs: note in `docs/architecture/admin.md` that records open in modals.

## Checks

- `npm run build` in `admin/` (type-check).
- `npm run test:e2e` in `admin/`.

Not doing: restyling raw list-row buttons, removing unused `sheet.tsx`.
