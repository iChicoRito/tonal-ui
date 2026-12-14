# tonal/ui — Production Plan and Build Prompt

> Give this whole file to a coding agent (for example Claude Code) when you start building the real product. It describes what exists today, what to build, how to protect the sounds, and how to check the work.

---

## 1. What exists today

- **tonal/ui** is a UI sound library: **3,000 sounds** in **60 categories of exactly 50 sounds each**.
- Separate from those, there is a **keyboard collection: 150 sounds** in **3 categories** (Linear switches, Tactile and clicky switches, More keyboards), plus a typing pad. Keyboard sounds are **not** part of the 3,000.
- Every sound is **generated in code** with the Web Audio API. There are no audio files.
- Everything currently lives in **one** `index.html` file (a private Claude artifact):
  - `<script id="engine">` — the sound engine: settings, mastering chain, spatial placement, instruments, the composer that generates sounds, all 3,150 recipes, per-sound loudness gains, loop player and keyboard engine.
  - A page script — the website: category side panel, sound cards, search, favorites, settings drawer, typing pad.
- **Problem:** the whole library, including every premium recipe, is readable by anyone who opens the page or uses **Copy ui-sounds.js**. That button must not exist in production.

---

## 2. Business model

### 2.1 Plans


|                           | Free                                          | Premium                                        | Ultra                                                   |
| ------------------------- | --------------------------------------------- | ---------------------------------------------- | ------------------------------------------------------- |
| Price                     | $0                                            | **$15 per year**                               | **$39.99 once (lifetime)**                              |
| Tagline                   | Try it out                                    | The core UI library, renewed yearly            | Pay once, own every sound, keyboards included           |
| Badge                     |                                               | Most popular                                   |                                                         |
| Sounds                    | 150 (section 9)                               | **1,850** (37 categories, section 2.2)         | **All 3,000** (60 categories) **+ 150 keyboard sounds** |
| Account                   | Free sign-in required                         | Yes                                            | Yes                                                     |
| Get sounds                | Free sounds as code or download               | Audio files and player for every Premium sound | Audio files and player for every sound                  |
| Keyboard switch packs (3) | No                                            | No                                             | Yes                                                     |
| Typing pad                | No                                            | No                                             | Yes                                                     |
| Commercial use            | Personal and commercial, with credit (decide) | **1 product**                                  | **Unlimited projects**                                  |
| Team seats                | 1                                             | 1                                              | **Up to 5**                                             |
| Updates                   | Free list may change                          | New sounds while subscribed                    | Future sounds included                                  |
| Extras                    |                                               |                                                | **Early access and priority requests**                  |


Premium is "Everything in Free, plus", and Ultra is "Everything in Premium, plus", so each plan also includes the plan below it.

### 2.2 What each plan unlocks (by whole category)


| Plan                   | Categories                                                                                                                                                                                                                                                                                                                                                                                                                                                     | Sounds              |
| ---------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------- |
| Premium (37)           | **Core UI (6):** CTA, Notification, Feedback, Others, Transition, System. **Product (9):** AI, Collaboration, Developer, Media, Celebration, Money, Accessibility, Wellness, Wearables. **Everyday app types (22):** Shopping, Social media, Messaging, Email, Calendar, Maps, Travel, Food, Learning, Security, Files, Notes, Photo and video, Design tools, Spreadsheets, Analytics, Projects, Support, Video calls, Browser, Health and medical, Smart home | 37 × 50 = **1,850** |
| Ultra only (23)        | **Specialty app types (6):** Car and EV, Dating, Crypto, Music making, Sports, Point of sale. **Styles (8):** 8-bit, Sci-fi HUD, Glitch, Soft and ASMR, Nature, Luxury, Kids, Materials. **Formats (6):** Loops, Sonic logos, Ringtones, Alarms, Game UI, Onboarding. **Seasonal and fun (3):** Holidays, Weather, Pets and mascots                                                                                                                            | 23 × 50 = **1,150** |
| Ultra only (keyboards) | Linear switches, Tactile and clicky switches, More keyboards, plus the typing pad                                                                                                                                                                                                                                                                                                                                                                              | 3 × 50 = **150**    |


Note: because Premium includes everything in Free, Premium users also get the 58 free sounds that sit in Ultra-only categories. They can play 1,908 sounds in total, but the 1,850 on the card is still the right number for the Premium library.

### 2.3 How billing works

- **Premium** is a yearly subscription that renews automatically. Send a reminder email before each renewal.
- **Ultra** is a single payment with no renewal.
- **Upgrade from Premium to Ultra:** offer a credit for the unused part of the current Premium year (decide), and cancel the Premium renewal automatically.
- **When Premium expires (recommended rule, confirm in your license):**
  - Products already shipped with Premium sounds can keep them.
  - The user can no longer download sounds, get new sounds, or use Premium sounds in new products.
  - Their account goes back to Free.
- **Team seats (Ultra):** the owner invites up to 5 people by email and can remove them. Each seat has its own sign-in.
- **Early access and priority requests (Ultra):** new sounds appear for Ultra first, and there is a request form whose entries are tagged Ultra.
- Payments go through a provider that acts as the seller for you and handles international sales tax: **Lemon Squeezy** or **Paddle**. Stripe also works, but then you handle tax. The provider must support both subscriptions and one-time payments.

### 2.4 Fixes needed on the pricing cards


| Card    | Current text                                                    | Change to                                                  | Why                                                                    |
| ------- | --------------------------------------------------------------- | ---------------------------------------------------------- | ---------------------------------------------------------------------- |
| Ultra   | "3,000 sounds" / "All 60 categories, incl. 150 keyboard sounds" | "3,150 sounds" / "All 60 categories + 150 keyboard sounds" | Keyboards are separate from the 3,000                                  |
| Premium | "Code for every sound"                                          | "Download every sound"                                     | Premium sounds are delivered as audio files, never as code (section 3) |
| Premium | "Updates while subscribed"                                      | Keep it, and link to the expiry rule in 2.3                | Users will ask what happens after the year ends                        |
| Premium | "Commercial use in 1 product"                                   | Keep it, and define "product" in the license               | One app or site, including its versions and platforms                  |


---

## 3. Core protection decision

**Premium sound recipes never leave the server. Not to visitors, and not to paying customers.**

Anything sent to a browser can be saved, and AI can quickly decode scrambled code. So:


| Who                                | What they receive                                                                             |
| ---------------------------------- | --------------------------------------------------------------------------------------------- |
| Visitor (not signed in)            | **Previews** of every sound as short audio files                                              |
| Free account                       | The 150 free sounds as code or downloads, plus previews of everything else                    |
| Paying customer (Premium or Ultra) | Sounds in their plan as **finished audio files** (several takes per sound) and a small player |
| Nobody                             | The engine's composer, recipes, palettes, gains or generation settings                        |


The engine and recipes are the "secret sauce". If they stay on the server, nobody can generate more sounds from them.

---

## 4. Target architecture

### 4.1 Code split


| Package          | Contents                                                                                                                       | Visibility                                     |
| ---------------- | ------------------------------------------------------------------------------------------------------------------------------ | ---------------------------------------------- |
| `player`         | Small audio player: loads audio files, picks a random take, applies light pitch, volume and stereo variation, loops seamlessly | Public                                         |
| `engine-free`    | Engine pieces needed for the 150 free sounds only                                                                              | Public                                         |
| `sounds-free`    | Recipes and gains for the 150 free sounds                                                                                      | Public                                         |
| `engine-private` | Full engine, composer, all recipes, gains, palettes                                                                            | **Server only, never bundled for the browser** |
| `tier.json`      | Lists the free sound keys and which categories are Premium or Ultra. The only place that decides access                        | Server + build                                 |


### 4.2 Render pipeline (runs on your server or in a build step)

1. For every premium sound, render **6–10 takes** with Humanize on, so each take differs slightly. Render loops as seamless loop files.
2. Encode: **OGG (Opus) and MP3** (Safari support), 48 kHz, plus a short **preview** version (one take, lower bitrate, about 96 kbps).
3. Store files privately (object storage, not publicly listed).
4. Keep a manifest per sound: key, name, category, number of takes, loop length (for loops), loudness gain.

### 4.3 The premium player

- `playSound("cta.submit")` picks a random take and applies light pitch, volume and stereo variation, so repeated sounds never feel robotic.
- Loops: gapless playback with crossfade between cycles.
- Same settings as today: volume, mute, random pitch, variation amount, stereo or 3D, width, room.
- Works offline once files are downloaded.

### 4.4 Accounts and access

- Sign-in with **email magic link** or **Google sign-in**. Don't store passwords yourself.
- Each account has a **plan** (free, premium, ultra) and, for Premium, an **expiry date**.
- Payment webhook → verify signature → create or update the entitlement and license key in the database.
- Subscription webhooks: **renewed** → extend expiry. **Canceled** → keep access until expiry. **Expired or payment failed** (after a grace period of a few days) → back to Free.
- Ultra purchase → plan becomes ultra with no expiry, and any Premium renewal is canceled.
- Refund or chargeback webhook → **remove access automatically**.
- Team seats: invited members share the owner's Ultra entitlement. Removing a member or refunding the owner removes their access too.
- Never trust the browser saying "this user is Premium" or "Ultra". Every paid request is checked on the server against the plan, the expiry date and the sound's category.

### 4.5 Delivery to buyers

- **Website:** signed-in buyers download single sounds, a category, or the full pack as a ZIP.
- **Download links:** signed and short-lived (for example 5 minutes).
- **CLI (optional):** `npx tonal add cta.submit --key=<license>` writes the audio files and player into the user's project.
- **Per-buyer watermark:** embed an **inaudible, unique audio watermark** in every file a buyer downloads, so leaked files can be traced to an account. Add the license ID to file metadata and to the player file header too.

### 4.6 Website changes

- Remove **Copy ui-sounds.js**.
- Free cards: play from code and copy free code.
- Premium cards: play the **preview audio**, show a lock badge, and open an upgrade dialog on copy or download.
- Add a **Free / Premium / Ultra filter** in the side panel, the **pricing section** (Free, Premium, Ultra tabs as designed), a signed-in state and a downloads page.
- Each locked card shows which plan unlocks it (Premium or Ultra).
- The typing pad and all keyboard categories are **Ultra only**.
- Account page: current plan, renewal or expiry date, upgrade to Ultra, manage team seats (Ultra), cancel renewal.

---

## 5. Security checklist


| Item                                    | What to do                                                                                                                 |
| --------------------------------------- | -------------------------------------------------------------------------------------------------------------------------- |
| Keep premium sounds off the public site | Only free sounds are in public code. Premium recipes stay on the server.                                                   |
| Recorded previews for premium           | Visitors hear short audio previews, never code.                                                                            |
| Audio-only delivery to buyers           | Buyers get audio files and a player, never recipes.                                                                        |
| Server-side purchase checks             | The server confirms access on every premium request.                                                                       |
| Verify payment notifications            | Check webhook signatures. Make handlers safe to run twice. Refunds and chargebacks remove access.                          |
| Protect secret keys                     | Payment keys, database passwords and signing secrets live in server environment settings, never in code or the repository. |
| Secure sign-in                          | Magic link or Google sign-in. Session cookies are HttpOnly, Secure and SameSite. Sessions expire.                          |
| Strong license keys                     | Long and random, stored hashed, limited per user or device, easy to revoke.                                                |
| Limit repeated requests                 | Rate-limit sign-in, downloads, previews and API calls. Add bot protection.                                                 |
| Secure downloads                        | Short-lived signed URLs. No public list of file locations.                                                                 |
| Watermark every buyer's files           | Inaudible per-buyer audio watermark plus metadata, so leaks can be traced.                                                 |
| Protect previews from bulk copying      | Short, single-take, lower quality, served only through your site, rate-limited.                                            |
| Never trust user input                  | Validate every value sent to the server: sound keys against an allow-list, emails, license keys.                           |
| Block script injection                  | Escape all user-visible text. Add a strict Content Security Policy.                                                        |
| HTTPS and security headers              | HTTPS everywhere, HSTS, frame protection, referrer policy, no MIME sniffing.                                               |
| Restrict which sites can call your API  | CORS limited to your own domain.                                                                                           |
| Protect the database                    | Least-privilege access, parameterized queries, encryption at rest, automatic backups.                                      |
| Keep dependencies safe                  | Few dependencies, lockfile, automatic security alerts, regular updates.                                                    |
| No source in production                 | No source maps. A CI check fails the build if any premium recipe, composer code or premium key appears in public output.   |
| Two-step login everywhere               | Hosting, code repository, payment provider, domain registrar, email.                                                       |
| Email security                          | SPF, DKIM and DMARC on your domain so sign-in links and receipts aren't faked or marked as spam.                           |
| Safe logging and monitoring             | Log errors and unusual activity (download spikes, many failed sign-ins). Never log passwords, keys or payment details.     |
| Emergency plan                          | Written steps to revoke keys, rotate secrets, restore backups and notify customers.                                        |
| Separate test and live                  | Separate keys, databases and payment modes for development, staging and production.                                        |
| Keep source private                     | Private repository. Don't share the artifact link or paste the full source into public tools.                              |


---

## 6. Legal and business checklist


| Item                                | What to do                                                                                                                                                                                                                                                                                                                         |
| ----------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| License terms                       | Free: personal and commercial use of the 150 free sounds (decide whether credit is required). Premium: commercial use in **1 product**. Ultra: **unlimited** projects for up to 5 team members. Not allowed for anyone: reselling, redistributing the sounds as a library or pack, reverse-engineering, or using them to train AI. |
| Terms of service and privacy policy | Required for selling. Explain what data you collect and why. Follow privacy laws where you and your customers are.                                                                                                                                                                                                                 |
| Refund policy                       | Set the refund window and rules. Refunds remove access automatically.                                                                                                                                                                                                                                                              |
| Define "lifetime" (Ultra)           | State that it means for as long as tonal/ui runs, and that future sounds and categories are included.                                                                                                                                                                                                                              |
| Define expiry (Premium)             | State what users may keep using after the year ends (section 2.3).                                                                                                                                                                                                                                                                 |
| Define "product" (Premium)          | One app or website, including its versions and platforms.                                                                                                                                                                                                                                                                          |
| Subscription rules                  | Show the renewal price and date before payment, send renewal reminders, and make canceling easy. Many countries require this.                                                                                                                                                                                                      |
| Taxes and registration              | Register the business where you live. A merchant-of-record provider handles international sales tax.                                                                                                                                                                                                                               |
| Brand names                         | Switch names like Topre, IBM, Holy Panda and Gateron belong to other companies. Get legal advice, or rename to descriptive names, before selling.                                                                                                                                                                                  |
| Originality                         | No code or sounds copied from other products, including Cue's sample.                                                                                                                                                                                                                                                              |
| Leak takedowns                      | Regularly search GitHub, marketplaces and forums. File takedown requests for copies.                                                                                                                                                                                                                                               |


---

## 7. Product and development checklist


| Item                                 | What to do                                                                                                                                                                                                                         |
| ------------------------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| One tier list                        | `tier.json` alone decides which sounds are Free, Premium and Ultra.                                                                                                                                                                |
| Permanent sound names                | Keys like `cta.submit` never change once published. Keep a changelog.                                                                                                                                                              |
| Browser and device testing           | Test Safari, iPhone (silent mode mutes web audio, sound needs a tap first), Android, Chrome, Firefox.                                                                                                                              |
| Performance                          | Load sounds per category, not all 3,150. Check phones don't lag with rapid sounds.                                                                                                                                                 |
| Respect users                        | No autoplay, mute always available, remember volume, respect reduced motion.                                                                                                                                                       |
| Automated checks                     | Before each release: every sound renders, plays without errors, stays unique and matches in loudness.                                                                                                                              |
| Error tracking and uptime monitoring | Alerts for outages and errors.                                                                                                                                                                                                     |
| Full purchase test                   | In test mode, for both Premium and Ultra: buy, sign in, download, refund, and confirm access is removed. For Premium, also test renewal, cancel, expiry and upgrade to Ultra. For Ultra, test inviting and removing a team member. |
| Support and docs                     | Setup guides, FAQ, contact channel.                                                                                                                                                                                                |
| Privacy-friendly analytics           | Popular sounds and drop-off points, without invasive tracking.                                                                                                                                                                     |


---

## 8. Build order

1. **Lock down:** split the code, remove Copy ui-sounds.js, add the CI leak check.
2. **Render pipeline:** generate takes, previews and seamless loops for all premium sounds.
3. **Public site:** free sounds from code, previews, lock badges showing Premium or Ultra, Free/Premium/Ultra filter, pricing section.
4. **Accounts and payments:** sign-in, Premium yearly subscription, Ultra one-time payment, webhooks, license keys, expiry, upgrades, refunds, team seats.
5. **Delivery:** downloads page, signed links, ZIP packs, watermarking, optional CLI.
6. **Hardening:** rate limits, bot protection, security headers, monitoring, emergency plan.
7. **Launch checks:** full purchase test, device testing, legal pages live.

---

## 9. Free tier (150 sounds)

Every one of the 60 main categories includes free sounds. Keyboard categories have none. 30 categories have 3 free sounds and 30 have 2. 30 × 3 + 30 × 2 = **150**.

### Core UI (3 each)


| Category     | Free sounds                           |
| ------------ | ------------------------------------- |
| CTA          | Primary press, Submit, Cancel         |
| Notification | Message, Mention, Reminder            |
| Feedback     | Success, Error, Warning               |
| Others       | Tab switch, Open, Close               |
| Transition   | Modal open, Modal close, Page forward |
| System       | Lock, Unlock, Charging                |


### Product (3 each)


| Category      | Free sounds                                 |
| ------------- | ------------------------------------------- |
| AI            | Prompt sent, Thinking, Response done        |
| Collaboration | Someone joined, Comment added, Approved     |
| Developer     | Build passed, Build failed, Commit          |
| Media         | Play, Pause, Next track                     |
| Celebration   | Confetti, Level up, Achievement             |
| Money         | Payment sent, Money received, Card declined |
| Accessibility | Focus moved, Form error, Form submitted     |
| Wellness      | Focus start, Break time, Meditation bell    |
| Wearables     | Wrist ping, Success pulse, Error pulse      |


### Formats (3 each)


| Category    | Free sounds                                |
| ----------- | ------------------------------------------ |
| Loops       | Loading dots, Spinner, Focus: rain         |
| Sonic logos | Bright, Minimal, Friendly                  |
| Ringtones   | Aurora, Breeze, Pebble                     |
| Alarms      | Rise and shine, Gentle wake, Kitchen timer |
| Game UI     | Menu select, Item pickup, Victory          |
| Onboarding  | Welcome, Next step, Setup complete         |


### Styles (3 each, except Kids and Materials with 2)


| Category      | Free sounds         |
| ------------- | ------------------- |
| 8-bit         | Tap, Success, Error |
| Sci-fi HUD    | Tap, Success, Error |
| Glitch        | Tap, Success, Error |
| Soft and ASMR | Tap, Success, Error |
| Nature        | Tap, Success, Error |
| Luxury        | Tap, Success, Error |
| Kids          | Tap, Celebrate      |
| Materials     | Wood tap, Glass tap |


### Seasonal and fun (2 each)


| Category         | Free sounds                  |
| ---------------- | ---------------------------- |
| Holidays         | Sleigh bells, Happy New Year |
| Weather          | Rain starting, Sunny         |
| Pets and mascots | Chirp, Mascot hello          |


### App types (3 each)


| Category     | Free sounds                                    |
| ------------ | ---------------------------------------------- |
| Shopping     | Added to bag, Order confirmed, Coupon unlocked |
| Social media | Like, Post published, Comment                  |
| Messaging    | Sent, Received, Typing                         |


### App types (2 each)


| Category           | Free sounds                               |
| ------------------ | ----------------------------------------- |
| Email              | Sent, New in inbox                        |
| Calendar           | Event created, Reminder 10 minutes        |
| Maps               | Route start, Arrived                      |
| Travel             | Booking confirmed, Gate change            |
| Food               | Order placed, Delivered                   |
| Learning           | Correct, Incorrect                        |
| Security           | Code correct, Code wrong                  |
| Files              | Upload done, File deleted                 |
| Notes              | Note saved, Checklist done                |
| Photo and video    | Filter applied, Export done               |
| Design tools       | Snap to grid, Group                       |
| Spreadsheets       | Formula done, Formula error               |
| Analytics          | Metric up, Metric down                    |
| Smart home         | Lights on, Doorbell                       |
| Car and EV         | Charging start, Seatbelt                  |
| Support            | Ticket opened, Ticket solved              |
| Dating             | Match, Like sent                          |
| Crypto             | Transaction confirmed, Transaction failed |
| Projects           | Task created, Task completed              |
| Music making       | Soft pad hit, Recording                   |
| Sports             | Goal, Final score                         |
| Point of sale      | Barcode scan, Payment approved            |
| Video calls        | Join call, Mic muted                      |
| Browser            | New tab, Download finished                |
| Health and medical | Appointment booked, Dose taken            |


### Ultra only, no free sounds

Linear switches, Tactile and clicky switches, More keyboards, and the typing pad.

---

## 10. Acceptance criteria

- In an anonymous browser, page source and network requests contain **no premium recipe code**, composer code or premium gains.
- A paying customer's downloads contain **only audio files and the player**, never recipes.
- Every paid sound has a preview that plays on the site.
- Each downloaded file carries the buyer's watermark, and a test leak can be traced to the right account.
- A refund removes access within one minute.
- Previews play without an account. The 150 free sounds work after a free sign-in.
- A Premium account can get exactly the 1,850 Premium sounds plus the free ones, and nothing from Ultra-only categories or keyboards.
- An Ultra account and its team members (up to 5) can get all 3,000 sounds, the 150 keyboard sounds and the typing pad.
- When a Premium subscription expires, the account returns to Free with no manual work.
- Upgrading from Premium to Ultra unlocks everything right away and stops the Premium renewal.
- Moving a sound or category between Free, Premium and Ultra only requires editing `tier.json`.
- Every sound plays on Safari (desktop and iPhone), Chrome, Firefox and Android.

---

## 11. Honest limits

- Whatever a paying customer downloads can be copied, and anything people can hear can be imitated.
- The goal is to **protect the recipes** so nobody else can generate more sounds, **trace leaks** to the account they came from, and have **legal tools** to remove copies.
- Regular new sounds, updates and good support make buying easier than pirating.