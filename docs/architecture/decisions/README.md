# Decisions (ADRs)

One file per decision. Copy `0000-template.md`, use the next number.
Do not edit an accepted decision. Write a new one that replaces it.

| # | Decision | Status |
|---|---|---|
| [0001](0001-synthesize-sounds-with-web-audio.md) | Make every sound with the Web Audio API, no audio files | accepted |
| [0002](0002-glaze-ui-components-only.md) | Build the UI from Glaze UI components only | accepted |
| [0003](0003-path-check-instead-of-router.md) | Pick the page from the URL path instead of a router | superseded by 0006 |
| [0004](0004-premium-sounds-as-previews.md) | Keep premium sound code off the client; play premium sounds from MP3 previews (amends 0001) | accepted |
| [0005](0005-label-only-tiers-pre-production.md) | Pre-production: tier.json labels 150 free sounds; every sound stays playable (amends 0004) | accepted |
| [0006](0006-nextjs-app-router-monolith.md) | Use Next.js App Router inside `web/` for a monolith architecture (supersedes 0003) | accepted |
| [0008](0008-admin-frontend.md) | Separate staff demo | accepted |
