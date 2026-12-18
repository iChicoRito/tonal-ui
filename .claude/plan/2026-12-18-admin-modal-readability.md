# Admin modals: readable content

Problems seen in screenshots: email repeated in header and body; raw dates (2026-12-18, 12/18/2026, 10:21:17 PM); every section titled "Details" with a rule between each; order totals read as a form; events as "date · text" strings in boxes; "1 devices"; badge repeated in prose; blue outline around the focused dialog; long hints right-aligned.

Changes (`admin/src/shared.tsx` + screens):
- Header: title and status badges on one row; one meta line under it.
- Sections separated by space, not rules; short counts as a right-aligned `hint`, sentences as a `note` under the title; danger zone is a tinted box with a full border.
- `Facts`: fixed label column on wide screens, stacked on phones.
- `when()` formats every date the same way; `plural()` fixes counts.
- `Timeline` shows "date · text" rows as date column + text.
- Orders: receipt block (item, coupon, tax, refunds, total paid).
- Remove duplicate facts (email, admin); specific section names (Key, Devices, Billing period, Summary).
- Sound preview: Play button and audio in one row; slimmer chart bars.
- Dialog panel focus outline removed in `index.css` (global `[tabindex]:focus-visible` rule from glaze.css).
