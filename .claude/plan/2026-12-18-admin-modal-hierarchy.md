# Admin modals: visual hierarchy + Glaze calendar for dates

Problem (from screenshots of every modal): plain title only; meta (email, id, status) lives in the body as "a · b" strings; body is flat with equal weight and hairlines everywhere; neutral, primary and destructive actions share rows; full-width submit buttons.

## Shared pieces (`admin/src/shared.tsx`)

- `Detail` gains `description` (muted meta line under the title), `badges` (status row) and `footer` (sticky action bar, right-aligned, muted background). Title becomes text-lg semibold.
- `Section`: title (+ optional hint) and content; sections separated by generous gap + top border.
- `Facts`: key/value `<dl>` grid (muted label column, value column) replacing dot-joined strings.
- `DatePicker`: Glaze `Popover` + `Calendar` (single mode), value kept as `YYYY-MM-DD` string, optional `min`. Replaces every `type="date"` input (grid From/To, grant expiry, extend expiry).

## Per modal

- Users: header = name, email · id, plan/status badges. Overview: Facts (source, expiry, license, team), Plans and access section, Account section, Danger zone section (suspend/ban/delete).
- Orders: header badges; Facts for user/date/reference; Line items as Facts; Provider events; refund form submit in footer.
- Teams, Licenses, Subscriptions, Jobs, Audit, Staff, Alerts, Ticket, Sound, Tier review, New job, Invite: same pattern (meta to header, Facts, Sections, primary action in footer).

## Deps

- Copy `calendar.tsx`, `popover.tsx` from glazeui-template. Add `react-day-picker` (needed by Calendar). No `date-fns`; format with `toLocaleDateString`.

## Checks

- `npm run build`, `npm run test:e2e` (update selectors for date fields if any), screenshots of every modal after.
