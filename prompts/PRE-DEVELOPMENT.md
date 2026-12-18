# tonal/ui — Admin Panel (PRE-DEVELOPMENT)

> ✅ **Phase 1 frontend implemented** in [admin/](../admin/) with mock data. All 14 Launch modules are available. The 8 Later modules have placeholder pages only.
> **Verification** on 2026-12-18 covered 30 development tests, 26 production tests and 24 browser checks. Native Safari verification is pending.
> **Phase 2 is pending.** Backend requirements are in sections 8 to 10. See section 11 for open decisions and the [production plan](PRODUCTION.md) for product details.

---

## 1. Purpose

The admin panel is where the tonal/ui owner and staff manage users, plans, payments, licenses, the sound library, releases and support.

It is a **separate app from the public website**. Customers never see it.

---

## 2. Product facts the admin panel must reflect


| Item                           | Value                                                                                                                                                       |
| ------------------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Main library                   | **3,000 sounds** in **60 categories**, 50 sounds each                                                                                                       |
| Keyboard collection (separate) | **150 sounds** in **3 categories** (Linear switches, Tactile and clicky switches, More keyboards) plus the typing pad. Not part of the 3,000                |
| Free                           | $0, **150 sounds**, free sign-in required                                                                                                                   |
| Premium                        | **$15 per year**, **1,850 sounds** (37 categories), commercial use in 1 product, updates while subscribed                                                   |
| Ultra                          | **$39.99 once (lifetime)**, all 3,000 sounds + 150 keyboard sounds + typing pad, unlimited projects, up to 5 team seats, early access and priority requests |
| Access rule                    | Decided by whole category in `tier.json`, plus the 150 free sound keys                                                                                      |
| Delivery                       | Paid sounds are delivered as **rendered audio files** and a small player. **Sound recipes never leave the server**                                          |


---

## 3. Scope

### 3.1 ✅ Phase 1 frontend with mock data

- Every screen in section 6, working with **mock data**.
- All data comes through **one data layer** (section 5.4) so the backend can be connected later without changing screens.
- Role-based display (what each role can see and click), simulated with a role switcher in development only.
- Loading, empty and error states on every screen.
- No real payments, emails, rendering or file storage.

### 3.2 Phase 2: backend (later, stack not chosen)

- Everything described in sections 8 to 10: data, endpoints, payment events, background jobs and security.
- Built with whatever stack is chosen in section 11.

### 3.3 Out of scope for the admin panel

- Showing or editing **sound recipe code**. The admin panel plays **rendered previews only**.
- The public website and customer account pages (covered in the production plan).

---

## 4. Modules overview


| #   | Module              | What it does                                                                             | Release | Phase 1 status |
| --- | ------------------- | ---------------------------------------------------------------------------------------- | ------- | --- |
| 1   | Dashboard           | Revenue, signups, active Premium and Ultra users, upcoming renewals, refunds, top sounds | Launch  | ✅ Implemented |
| 2   | Users               | Search users, see plan, expiry, purchases, downloads, sign-in history. Suspend or ban    | Launch  | ✅ Implemented |
| 3   | Plans and access    | Grant, change or remove a plan by hand. Extend a Premium expiry date                     | Launch  | ✅ Implemented |
| 4   | Orders and payments | Purchases, renewals, failed payments, refunds, chargebacks from the payment provider     | Launch  | ✅ Implemented |
| 5   | Subscriptions       | Premium renewals, cancellations, expiries, grace periods, Premium-to-Ultra upgrades      | Launch  | ✅ Implemented |
| 6   | License keys        | View, revoke and reissue keys. See usage per key                                         | Launch  | ✅ Implemented |
| 7   | Sound library       | All 3,150 sounds with name, category, plan, preview player and status                    | Launch  | ✅ Implemented |
| 8   | Tier manager        | Edit free sounds and which categories are Premium or Ultra                               | Launch  | ✅ Implemented |
| 9   | Render jobs         | Start and monitor rendering of takes, previews and loops. Retry failures                 | Launch  | ✅ Implemented |
| 10  | Admin roles         | Owner, Admin and Support accounts and permissions                                        | Launch  | ✅ Implemented |
| 11  | Audit log           | Every admin action: who, what, when                                                      | Launch  | ✅ Implemented |
| 12  | Team seats          | Ultra teams and members (up to 5). Add or remove members                                 | Launch  | ✅ Implemented |
| 13  | Downloads and usage | Downloads per user and per sound. Alerts for unusual spikes                              | Launch  | ✅ Implemented |
| 14  | Support inbox       | Customer messages and Ultra priority requests, linked to accounts                        | Launch  | ✅ Implemented |
| 15  | Leak tracking       | Read the watermark from a leaked file to find the source account                         | Later   | ✅ Placeholder only |
| 16  | Coupons and promos  | Discount codes, founding lifetime deals, launch sales                                    | Later   | ✅ Placeholder only |
| 17  | Sound requests      | Ultra sound requests: vote, plan, mark done                                              | Later   | ✅ Placeholder only |
| 18  | Release manager     | Publish new sounds or categories, Ultra early access, changelog                          | Later   | ✅ Placeholder only |
| 19  | Emails              | Edit renewal, receipt, welcome and expiry emails. Send announcements                     | Later   | ✅ Placeholder only |
| 20  | Analytics           | Popular sounds, searches with no results, Free-to-paid conversion, churn                 | Later   | ✅ Placeholder only |
| 21  | Site settings       | Pricing text, banners, maintenance mode, feature switches                                | Later   | ✅ Placeholder only |
| 22  | Security center     | Failed admin sign-ins, admin sessions, API keys, rate-limit hits                         | Later   | ✅ Placeholder only |


The status column tracks the frontend only. Payments, emails, rendering and admin authentication are simulated.

---

## 5. Frontend foundations

### 5.1 Stack

- Use the **same frontend stack and design system as the main tonal/ui project**. Don't introduce a new framework.
- Match the tonal/ui look: shadcn-style components, zinc neutrals, Geist font, Tabler icons, light and dark mode.
- Plan colors used as badges everywhere:
  - **Free:** neutral gray.
  - **Premium:** gold, matching the Premium pricing card.
  - **Ultra:** blue, matching the Ultra pricing card.

### 5.2 Layout

- **Left sidebar** with grouped navigation:
  - **Overview:** Dashboard.
  - **Customers:** Users, Team seats, Support inbox, Sound requests.
  - **Billing:** Orders and payments, Subscriptions, License keys, Coupons and promos.
  - **Library:** Sound library, Tier manager, Render jobs, Release manager.
  - **Insights:** Downloads and usage, Analytics, Leak tracking.
  - **Settings:** Admin roles, Audit log, Emails, Site settings, Security center.
- **Top bar:** global search (users by email, orders by ID, sounds by name or key), environment badge (Development, Staging, Live), signed-in admin menu.
- Sidebar collapses to icons on narrow screens and becomes a drawer on phones. The panel must be usable on a phone for quick support tasks, but is designed for desktop first.

### 5.3 Shared components


| Component                       | Used for                                                                                    |
| ------------------------------- | ------------------------------------------------------------------------------------------- |
| Data table                      | Sorting, filters, column visibility, pagination, row selection, bulk actions, CSV export    |
| Filter bar                      | Search, plan filter, status filter, date range                                              |
| Detail drawer                   | Opening a row without leaving the list                                                      |
| Stat card                       | Dashboard numbers with change versus previous period                                        |
| Chart                           | Revenue, signups, downloads over time                                                       |
| Plan badge                      | Free, Premium, Ultra                                                                        |
| Status badge                    | Active, expired, canceled, refunded, failed, suspended, and so on                           |
| Confirm dialog                  | Risky actions. Asks for a reason and, for the most dangerous ones, typing a word to confirm |
| Preview player                  | Plays the **rendered preview audio** of a sound. Never loads recipe code                    |
| Empty, loading and error states | Every list and page                                                                         |
| Toasts                          | Success and failure messages after actions                                                  |
| Permission gate                 | Hides or disables actions the current role can't perform                                    |


### 5.4 Data layer (important for Phase 2)

- All screens get data from **one service layer** with one function per action (for example `getUsers`, `grantPlan`, `revokeLicense`).
- In Phase 1, that layer returns **mock data** with realistic delays and occasional errors so loading and error states can be tested.
- In Phase 2, only the inside of the service layer changes to call the real backend. **Screens don't change.**
- Every function's inputs and outputs follow the shapes in section 8 and the endpoint list in section 9.

### 5.5 Mock data rules

- About 500 users with a realistic mix: mostly Free, some Premium (active, canceled, expired, in grace period), some Ultra, a few teams.
- About 1,000 orders including renewals, failed payments, refunds and chargebacks.
- The real sound list (keys, names, categories) for all 3,150 sounds, taken from the tonal/ui project.
- **No sound recipe code in mock data.** Use names, keys and categories only. Preview players can use placeholder audio.
- Fake emails and names only. No real customer data.

---

## 6. Module specifications

Each module lists its screens, what it shows, its actions and which roles can use it.

### 6.1 Dashboard ✅

- **Shows:** revenue today, this month and all time (split by Premium and Ultra); new signups; active Premium; total Ultra; Premium renewals in the next 30 days; failed payments; refunds this month; Free-to-paid conversion; top 10 downloaded sounds; recent orders; latest support messages.
- **Charts:** revenue over time, signups over time, plan mix.
- **Filters:** date range.
- **Roles:** Owner, Admin. Support sees no revenue numbers.

### 6.2 Users ✅

- **List:** email, name, plan, status, expiry date (Premium), signup date, last sign-in, total spent.
- **Filters:** plan, status (active, suspended, banned), signup date, has team.
- **User detail page, with tabs:**
  - **Overview:** plan, expiry, license key (masked), team membership.
  - **Orders:** this user's payments and refunds.
  - **Downloads:** recent downloads and counts.
  - **Sign-ins:** recent sign-ins with device and approximate location.
  - **Support:** this user's messages.
  - **Notes:** internal staff notes.
  - **Activity:** audit log entries about this user.
- **Actions:** suspend, unsuspend, ban, sign out all sessions, resend sign-in email, add note. Delete account (Owner only, with confirmation and a reason).
- **Roles:** Owner and Admin can do everything except delete (Owner only). Support can view and add notes, and resend sign-in emails.

### 6.3 Plans and access ✅

- Lives inside the user detail page, plus a "Grant access" button in the Users list.
- **Actions:**
  - Grant Premium for a set period.
  - Grant Ultra.
  - Extend Premium expiry.
  - Downgrade to Free.
  - Mark a grant as gift, compensation, partner or test.
- Every change requires a **reason** and is written to the audit log.
- **Roles:** Owner, Admin.

### 6.4 Orders and payments ✅

- **List:** order ID, user, plan, type (new, renewal, upgrade), amount, currency, status (paid, failed, refunded, partially refunded, chargeback), date, payment provider reference.
- **Order detail:** line items, tax, coupon used, provider events received for this order.
- **Actions:** refund (full or partial; Phase 2 sends it to the payment provider), open in the payment provider's dashboard, resend receipt.
- **Roles:** Owner, Admin. Support can view without amounts or refund buttons (decide).

### 6.5 Subscriptions ✅

- **List:** Premium subscriptions with status (active, canceled but still active until expiry, in grace period, expired), renewal date, started date.
- **Views:** renewing this week, failed renewals, recently expired, upgraded to Ultra.
- **Actions:** cancel renewal, resume renewal, extend expiry.
- **Roles:** Owner, Admin.

### 6.6 License keys ✅

- **List:** key (masked, last 4 characters visible), user, plan, created date, status (active, revoked), number of projects or devices.
- **Actions:** revoke, reissue (revokes the old key and creates a new one), view usage.
- Full keys are **never shown again** after creation. Reissue instead.
- **Roles:** Owner, Admin. Support can view masked keys.

### 6.7 Sound library ✅

- **List:** all 3,150 sounds: key (for example `cta.submit`), name, category, collection (Main or Keyboard), plan (Free, Premium, Ultra), render status, number of takes, loop (yes or no), downloads.
- **Filters:** collection, category, plan, render status, loop.
- **Sound detail drawer:** name, description, use case, preview player, render history, downloads chart.
- **Actions:** edit name, description and use case; mark hidden or visible; send to re-render.
- **Never** shows recipe code.
- **Counters at the top:** 3,000 main, 150 keyboard, render failures, hidden sounds.
- **Roles:** Owner, Admin. Support can view and play previews.

### 6.8 Tier manager ✅

- **Shows:** the 63 categories grouped like the public site, each marked Free sounds, Premium or Ultra.
- **Free sounds editor:** pick which sounds are free in each category, with a live total that must equal **150**.
- **Live counters:** Free 150, Premium 1,850, Ultra 3,000 + 150 keyboard.
- **Actions:** move a category between Premium and Ultra; change free sounds; save as draft; publish.
- **Publish screen:** shows the changes (added and removed) and the new totals, and asks for confirmation.
- **Roles:** Owner only for publishing. Admin can prepare a draft.

### 6.9 Render jobs ✅

- **List:** job ID, scope (one sound, a category, all), type (takes, previews, loops), status (queued, running, done, failed), progress, started, finished, started by.
- **Actions:** start a new job, cancel, retry failed items.
- **Job detail:** list of failed sounds with the error.
- **Roles:** Owner, Admin.

### 6.10 Admin roles ✅

- **List:** admin accounts with role, two-step login status, last sign-in.
- **Roles:**
  - **Owner:** everything.
  - **Admin:** everything except publishing tiers, managing admins, deleting users and site-wide settings.
  - **Support:** view users and orders, help with sign-in issues, reply to support, add notes.
- **Actions:** invite admin, change role, remove admin, force sign-out.
- An account can't use the panel until two-step login is set up.
- **Roles:** Owner only.

### 6.11 Audit log ✅

- **List:** time, admin, action, target (user, order, sound, setting), reason, before and after values.
- **Filters:** admin, action type, target, date range.
- Read-only. Entries can't be edited or deleted from the panel.
- **Roles:** Owner, Admin.

### 6.12 Team seats ✅

- **List:** Ultra teams with owner, number of members out of 5, created date.
- **Team detail:** members, invite status, joined date.
- **Actions:** remove member, cancel pending invite, transfer ownership.
- **Roles:** Owner, Admin. Support can view.

### 6.13 Downloads and usage ✅

- **Shows:** downloads over time, top sounds, top categories, top users by downloads.
- **Alerts list:** accounts downloading far more than normal, many downloads in a short time, many failed requests.
- **Actions:** mark an alert reviewed, open the user, suspend the user.
- **Roles:** Owner, Admin.

### 6.14 Support inbox ✅

- **List:** subject, user, plan badge (Ultra marked priority), status (open, waiting, solved), assigned to, last update.
- **Conversation view:** messages, user summary on the side (plan, expiry, recent orders), internal notes.
- **Actions:** reply, assign, change status, add tag.
- **Roles:** everyone.

### 6.15 to 6.22 "Later" modules (placeholder pages in Phase 1) ✅


| Module             | Main screens and actions                                                                         |
| ------------------ | ------------------------------------------------------------------------------------------------ |
| Leak tracking      | Upload a file, see the matched account and download time, then suspend or revoke                 |
| Coupons and promos | Create codes (percent or fixed, plan, expiry, usage limit), see usage                            |
| Sound requests     | Request list with votes and status (new, planned, in progress, released)                         |
| Release manager    | Draft a release (new sounds or categories), Ultra early-access date, public date, changelog text |
| Emails             | Edit templates with preview, send test email, announcement to a plan or all users                |
| Analytics          | Funnels, conversion, churn, searches with no results                                             |
| Site settings      | Pricing text, announcement banner, maintenance mode, feature switches                            |
| Security center    | Failed admin sign-ins, active admin sessions, API keys, rate-limit events                        |


---

## 7. Roles and permissions summary


| Area                  | Owner | Admin      | Support                 |
| --------------------- | ----- | ---------- | ----------------------- |
| Dashboard revenue     | Yes   | Yes        | No                      |
| View users and orders | Yes   | Yes        | Yes (no refund buttons) |
| Suspend or ban users  | Yes   | Yes        | No                      |
| Delete users          | Yes   | No         | No                      |
| Grant or change plans | Yes   | Yes        | No                      |
| Refunds               | Yes   | Yes        | No                      |
| License keys          | Yes   | Yes        | View masked only        |
| Sound library edits   | Yes   | Yes        | View only               |
| Tier publishing       | Yes   | Draft only | No                      |
| Render jobs           | Yes   | Yes        | No                      |
| Manage admins         | Yes   | No         | No                      |
| Audit log             | Yes   | Yes        | No                      |
| Support inbox         | Yes   | Yes        | Yes                     |
| Site settings         | Yes   | No         | No                      |


In Phase 1 the frontend hides or disables actions by role. **In Phase 2 the backend must enforce the same rules**, because hiding buttons is not security.

---

## 8. Backend requirements: data (stack not chosen)

These are the records the backend must store. Field names are suggestions; the database is not chosen.


| Record          | Main fields                                                                                                           |
| --------------- | --------------------------------------------------------------------------------------------------------------------- |
| User            | id, email, name, status (active, suspended, banned), created at, last sign-in at                                      |
| Entitlement     | user id, plan (free, premium, ultra), source (purchase, grant, team), expires at (Premium only), grant reason         |
| Subscription    | user id, provider subscription id, status (active, canceled, grace, expired), current period end, canceled at         |
| Order           | id, user id, provider order id, plan, type (new, renewal, upgrade), amount, currency, tax, coupon, status, created at |
| Refund          | order id, amount, reason, created at, created by                                                                      |
| License key     | id, user id, hashed key, last 4 characters, status, created at, revoked at                                            |
| Team            | id, owner user id, created at                                                                                         |
| Team member     | team id, user id or invited email, status (invited, active, removed), joined at                                       |
| Sound           | key, name, description, use case, category, collection (main or keyboard), hidden, loop length                        |
| Category        | key, name, group, collection, plan (premium or ultra)                                                                 |
| Free list       | sound keys (exactly 150)                                                                                              |
| Tier version    | id, status (draft, published), changes, published by, published at                                                    |
| Render job      | id, scope, type, status, progress, errors, started by, started at, finished at                                        |
| Rendered file   | sound key, take number, kind (take, preview, loop), format, storage location, created at                              |
| Download        | user id, sound key or pack, time, IP address (shortened), watermark id                                                |
| Watermark       | id, user id, download id                                                                                              |
| Support ticket  | id, user id, subject, status, priority, assigned admin                                                                |
| Support message | ticket id, author (user or admin), body, internal note flag, created at                                               |
| Admin account   | id, email, role, two-step status, last sign-in                                                                        |
| Audit entry     | id, admin id, action, target type, target id, reason, before, after, time                                             |
| Alert           | id, type, user id, details, status (new, reviewed), created at                                                        |


**Never stored in any of these records:** card numbers or bank details (the payment provider keeps them), plain license keys (hashed only).

---

## 9. Backend requirements: endpoints the frontend will call

Method and path are suggestions. The real format depends on the chosen stack. Every endpoint requires a signed-in admin and checks the role.


| Area          | Endpoints                                                                                                                                                   |
| ------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Dashboard     | GET dashboard summary (date range)                                                                                                                          |
| Users         | GET users (search, filters, page) · GET user · POST suspend · POST unsuspend · POST ban · POST sign out all · POST resend sign-in · POST note · DELETE user |
| Plans         | POST grant plan · POST extend expiry · POST downgrade                                                                                                       |
| Orders        | GET orders · GET order · POST refund · POST resend receipt                                                                                                  |
| Subscriptions | GET subscriptions · POST cancel renewal · POST resume renewal                                                                                               |
| License keys  | GET keys · POST revoke · POST reissue                                                                                                                       |
| Sounds        | GET sounds · GET sound · PATCH sound details · POST re-render                                                                                               |
| Tiers         | GET current tiers · GET draft · PUT draft · POST publish                                                                                                    |
| Render jobs   | GET jobs · GET job · POST start job · POST cancel · POST retry failed                                                                                       |
| Teams         | GET teams · GET team · POST remove member · POST cancel invite · POST transfer owner                                                                        |
| Downloads     | GET download stats · GET alerts · POST mark alert reviewed                                                                                                  |
| Support       | GET tickets · GET ticket · POST reply · POST assign · POST status                                                                                           |
| Admins        | GET admins · POST invite · PATCH role · DELETE admin · POST force sign-out                                                                                  |
| Audit         | GET audit entries (filters, page)                                                                                                                           |


**Shared rules for all endpoints:**

- Lists are paginated and accept search, filters and sorting.
- Errors return a clear message and an error code the frontend can show.
- Every action that changes data writes an audit entry, and risky actions require a reason.
- Preview audio is served through short-lived signed links, never as public files.

---

## 10. Backend requirements: events, jobs and security

### 10.1 Payment provider events (provider not chosen: Lemon Squeezy or Paddle)


| Event                 | What the backend does                                                                             |
| --------------------- | ------------------------------------------------------------------------------------------------- |
| Order paid (Premium)  | Create order, subscription and entitlement with expiry one year ahead, create license key         |
| Order paid (Ultra)    | Create order and Ultra entitlement with no expiry, cancel any Premium renewal, create license key |
| Subscription renewed  | Extend expiry by one year, create renewal order                                                   |
| Subscription canceled | Mark canceled. Access continues until expiry                                                      |
| Payment failed        | Start grace period (a few days), notify user                                                      |
| Subscription expired  | Entitlement back to Free                                                                          |
| Refund                | Record refund, remove access, revoke license key                                                  |
| Chargeback            | Same as refund, and flag the account                                                              |


All events: verify the provider's signature, ignore duplicates, and log the raw event.

### 10.2 Background jobs

- **Expiry check:** daily, moves expired Premium accounts to Free.
- **Renewal reminders:** emails before Premium renews.
- **Render jobs:** render takes, previews and loops, store files, update status.
- **Usage alerts:** detect unusual download patterns.
- **Backups:** automatic database backups.

### 10.3 Admin security

- Admin panel on its **own address** (for example [admin.yoursite.com](http://admin.yoursite.com)), not linked from the public site.
- **Two-step login required** for all admins.
- **Server checks the role on every request.**
- Short sessions with automatic sign-out when idle.
- Rate limiting and lockout after repeated failed sign-ins.
- Optional: allow admin sign-in only from approved IP addresses.
- **No recipe code anywhere in the admin panel**, so a stolen admin login can't expose the sounds' source.
- Audit log can't be edited or deleted through the panel.
- Separate admin accounts for each person. No shared logins.

---

## 11. Open decisions (choose before Phase 2)


| Decision                                       | Options to consider     |
| ---------------------------------------------- | ----------------------- |
| Backend language and framework                 | Not chosen              |
| Database                                       | Not chosen              |
| Hosting                                        | Not chosen              |
| Sign-in provider for admins and users          | Not chosen              |
| Payment provider                               | Lemon Squeezy or Paddle |
| Email provider                                 | Not chosen              |
| File storage for rendered audio                | Not chosen              |
| Audio watermarking tool                        | Not chosen              |
| Error tracking and monitoring                  | Not chosen              |
| Support inbox: build it or use an outside tool | Not chosen              |
| Can Support see order amounts?                 | Yes or no               |
| Free users must credit tonal/ui?               | Yes or no               |
| Premium-to-Ultra upgrade credit                | Yes or no, and how much |


---

## 12. Phase 1 build order (frontend)

1. ✅ Layout, sidebar, top bar, theme, plan and status badges.
2. ✅ Shared components: data table, filter bar, detail drawer, dialogs, preview player, states.
3. ✅ Data layer with mock data and simulated delays and errors.
4. ✅ Dashboard.
5. ✅ Users, user detail and Plans and access.
6. ✅ Orders and payments, Subscriptions, License keys.
7. ✅ Sound library, Tier manager, Render jobs.
8. ✅ Team seats, Downloads and usage, Support inbox.
9. ✅ Admin roles, Audit log, development role switcher.
10. ✅ "Coming soon" pages for Later modules.

---

## 13. Phase 1 acceptance criteria

- ✅ Every Launch module works end to end on mock data: lists, filters, details and actions with confirmation and toasts.
- ✅ Every screen has loading, empty and error states.
- ✅ Switching role between Owner, Admin and Support hides or disables the right actions (section 7).
- ✅ The Sound library shows **3,000 main** and **150 keyboard** sounds, and the Tier manager shows **Free 150, Premium 1,850, Ultra 3,000 + 150 keyboard**.
- ✅ The Tier manager won't publish unless the free list is exactly 150.
- ✅ Risky actions ask for a reason and appear in the mock audit log.
- ✅ **No sound recipe code** exists anywhere in the admin panel code or mock data.
- ✅ All data access goes through the data layer, so Phase 2 can connect the backend without changing screens.
- [ ] Verify native Safari. ✅ Chrome, Edge, Firefox, WebKit and phone-sized layouts passed the browser checks.