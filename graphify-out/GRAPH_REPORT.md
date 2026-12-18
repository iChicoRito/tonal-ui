# Graph Report - tonal-ui-sounds-admin  (2026-12-18)

## Corpus Check
- 214 files · ~209,347 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 16 file(s) not represented in the graph (top: (none) 8, .css 8)

## Summary
- 1629 nodes · 3405 edges · 150 communities (111 shown, 39 thin omitted)
- Extraction: 96% EXTRACTED · 4% INFERRED · 0% AMBIGUOUS · INFERRED: 126 edges (avg confidence: 0.92)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `a784cbdc`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- Which skill for which task
- CLAUDE.md
- index.js
- synth-pad.tsx
- check-claude-md.js
- NNNN. [DECISION TITLE]
- settings-sheet.tsx
- Skills and plugins
- hero.tsx
- ref_react
- Plan before bigger tasks
- AGENTS.md
- check-work.md
- git.md
- graphify.md
- keep-it-simple.md
- plain-language.md
- service.ts
- components.json
- steps
- dependencies
- sidebar.tsx
- web/package.json
- Button
- render-previews.mjs
- check-bundle.mjs
- Objective: Prevent Client Exposure of Premium Sound Code in tonal/ui
- 6. Module specifications
- ref_playwright_test
- Plan: keep premium sound code off the client (prompt-02)
- scripts
- prompt-01.md
- compilerOptions
- Fill-in prompt (agents-md-kit)
- sounds-premium/package.json
- 2026-12-11-fill-agents-md-kit.md
- Objective: Three-Tier Modern Pricing Page Design
- Grainient.tsx
- library
- SOUNDS
- switches
- ref_next
- Parts
- Proposed Changes
- Proposed Changes
- Proposed Changes
- keyboard-sim.tsx
- auth.tsx
- **Objective: Interactive Sound Playground and Mechanical Keyboard Simulator**
- What Changes
- Implementation Plan: Sticky Bottom Footer, Tactile Sound Pads & Glowing Beat Loop
- tonal/ui — Admin Panel (PRE-DEVELOPMENT)
- Prompt 05: 150 free sounds, keyboards Pro (label-only tiers)
- Implementation Plan: Show MiniPlayer Only for Sound Cards
- Implementation Plan: Remove Subtitles from Sound Pads
- Implementation Plan: Remove Sound Explorer
- Implementation Plan: Center & Improve Readability on Glowing Sound Pads
- tonal-new-sounds.js
- Implementation Plan: Use Glaze UI `ScrollArea` Components
- sections/library.tsx
- ui-sounds.d.ts
- ref_cn
- Objective: Update Free Sound Tier Distribution and Pre-Production Playback Access
- Pricing page: Free, Premium, Ultra (prompt-06)
- Pricing: moving glow border + particles on Premium and Ultra
- Data flow
- 2026-12-11-sync-artifact-pos-switches.md
- Sounds page performance
- Docs: multi-page documentation like nexus-ui.com/docs
- Sync the sound library with reference/tonal-ui.html
- customers.spec.ts
- Implementation Plan: Match `/sounds` Sidebar Layout to `/docs`
- shared.tsx
- customer-service.ts
- library-service.ts
- tonal/ui — Production Plan and Build Prompt
- console.tsx
- types.ts
- docs-pages.tsx
- insights.tsx
- compilerOptions
- audio-waveform.tsx
- ScrollArea
- admin/package.json
- mini-player.tsx
- dependencies
- customers.tsx
- Choice
- admin/src/components/ui/toast.tsx
- 5. Frontend foundations
- route.ts
- Next.js App Router Migration Plan (Option A: In-Place Inside `web/`)
- **Objective: Implement Authentication and Pre-Production Access Control Planning**
- 9. Free tier (150 sounds)
- export-admin-catalog.mjs
- 4. Target architecture
- Implementation Plan: Distinct Sidebar Group Labels vs. Menu Items
- docs/README.md
- web/src/components/ui/toast.tsx
- Pre-Production Access Control Plan
- Proposed Changes
- scripts
- progress.tsx
- tonal/ui Admin Panel — Phase 1 Implementation Plan
- Implementation Plan: 3D Tilted Card Hover Effect on Sound Cards
- Docs
- 10. Backend requirements: events, jobs and security
- Setup
- app-shell.tsx
- Notices
- admin/src/app/layout.tsx
- Implementation Plan: Declutter Library Typing Pad Switch Selectors
- react-dom@^19.2.6
- web/src/app/layout.tsx
- 0005-label-only-tiers-pre-production.md
- 3. Scope
- sound-provider.tsx
- 0008. Separate staff demo
- Database schema
- admin/AGENTS.md
- Architecture overview
- web/AGENTS.md
- Admin modals: visual hierarchy + Glaze calendar for dates
- cn@^0.4.0
- 2. Business model
- 0001. Make every sound with the Web Audio API, no audio files
- shadcn@^4.21.4
- decisions/README.md
- @tailwindcss/postcss@^4
- audio-analyser.ts
- admin/postcss.config.mjs
- styles.d.ts
- clsx@^2.1.1
- next@latest
- react@^19.2.6
- react-dom@^19.2.6
- shadcn@^4.21.4
- tailwindcss@^4
- @tailwindcss/postcss@^4
- tw-animate-css@^1.4.0
- web/postcss.config.mjs
- 0002. Build the UI from Glaze UI components only
- 0003. Pick the page from the URL path instead of a router
- @base-ui/react@^1.8.0
- lucide-react@^1.43.0
- next@latest
- react-day-picker
- tailwindcss@^4
- Admin panel

## God Nodes (most connected - your core abstractions)
1. `Button()` - 44 edges
2. `Button()` - 34 edges
3. `Grid()` - 29 edges
4. `playSynth()` - 28 edges
5. `Customers()` - 26 edges
6. `KeyboardSim()` - 24 edges
7. `EmptyState()` - 23 edges
8. `Detail()` - 22 edges
9. `tone()` - 21 edges
10. `Console()` - 21 edges

## Surprising Connections (you probably didn't know these)
- `Changes` --references--> `Prefs`  [INFERRED]
  .agents/plan/2026-12-11-navbar-theme-toggle.md → web/src/components/sound-provider.tsx
- `Plan: new artifact sounds + category side panel` --references--> `SoundRow`  [INFERRED]
  .claude/plan/2026-12-11-new-sounds-side-panel.md → web/src/lib/ui-sounds.d.ts
- `1. Audio Engine & Real-Time Analyser` --references--> `SynthSpec`  [INFERRED]
  .agents/plan/2026-12-11-sound-playground-keyboard-sim.md → web/src/lib/ui-sounds.d.ts
- `1. `web/src/sections/pricing.tsx` (new)` --references--> `Pricing()`  [INFERRED]
  .claude/plan/2026-12-13-pricing-page.md → web/src/sections/pricing.tsx
- `Key Design Decisions` --references--> `output()`  [INFERRED]
  .agents/plan/2026-12-11-sound-playground-keyboard-sim.md → web/src/lib/engine-core.js

## Import Cycles
- None detected.

## Communities (150 total, 39 thin omitted)

### Community 0 - "Which skill for which task"
Cohesion: 0.25
Nodes (7): Bugs and checking, Code review, Frontend and UI/UX, Help and reference, Planning and building, Which skill for which task, Writing and communication

### Community 1 - "CLAUDE.md"
Cohesion: 0.22
Nodes (8): Commands, Docs, Keeping this file small, Project, Rules, Setup, Structure, Where things go

### Community 2 - "index.js"
Cohesion: 0.08
Nodes (85): 1. Audio Engine & Real-Time Analyser, GAINS, GEN, keys, library, MATS, MSLIDE, plan() (+77 more)

### Community 3 - "synth-pad.tsx"
Cohesion: 0.09
Nodes (39): metadata, PricingPage(), PixelBurst(), SoundGlow(), Prefs, Slider(), Tabs(), TabsContent() (+31 more)

### Community 5 - "NNNN. [DECISION TITLE]"
Cohesion: 0.40
Nodes (4): Consequences, Context, Decision, NNNN. [DECISION TITLE]

### Community 6 - "settings-sheet.tsx"
Cohesion: 0.20
Nodes (13): Sheet(), SheetContent(), SheetDescription(), SheetHeader(), SheetOverlay(), SheetPortal(), SheetTitle(), Switch() (+5 more)

### Community 7 - "Skills and plugins"
Cohesion: 0.50
Nodes (3): Main skills, Project skills, Skills and plugins

### Community 8 - "hero.tsx"
Cohesion: 0.12
Nodes (13): Px, SidePreset, SIDES, WALL_STYLES, ColorTone, Cat, CAT_COLORS, FREE (+5 more)

### Community 9 - "ref_react"
Cohesion: 0.20
Nodes (26): Input(), Textarea(), Inbox(), Alerts(), count(), date(), groups, Jobs() (+18 more)

### Community 17 - "service.ts"
Cohesion: 0.19
Nodes (16): redact(), redact(), refresh(), actions, admin(), demo, development, latency() (+8 more)

### Community 18 - "components.json"
Cohesion: 0.09
Nodes (21): aliases, components, hooks, lib, ui, utils, iconLibrary, menuAccent (+13 more)

### Community 19 - "steps"
Cohesion: 0.11
Nodes (17): defaults, runs-on, steps, run, jobs, build, name, on (+9 more)

### Community 20 - "dependencies"
Cohesion: 0.13
Nodes (15): dependencies, @base-ui/react@^1.8.0, class-variance-authority@^0.7.1, cn@^0.4.0, @fontsource-variable/geist-mono@^5.3.0, @fontsource-variable/manrope@^5.3.0, lucide-react@^1.43.0, tailwind-merge@^3.3.1 (+7 more)

### Community 21 - "sidebar.tsx"
Cohesion: 0.07
Nodes (24): Separator(), Sheet(), SheetContent(), SheetDescription(), SheetHeader(), SheetOverlay(), SheetPortal(), SheetTitle() (+16 more)

### Community 22 - "web/package.json"
Cohesion: 0.14
Nodes (19): @breezystack/lamejs, devDependencies, @breezystack/lamejs@^1.2.7, playwright@^1.66.0, @playwright/test@^1.66.0, @types/node@^24, @types/react@^19, @types/react-dom@^19 (+11 more)

### Community 23 - "Button"
Cohesion: 0.10
Nodes (29): Proposed Changes, `web/src/sections/library.tsx`, HomeClient(), metadata, PrivacyPage(), metadata, TermsPage(), NotFound() (+21 more)

### Community 24 - "render-previews.mjs"
Cohesion: 0.14
Nodes (6): CATALOG, ADR-0005, openPage(), OUT, PREMIUM, ROOT

### Community 25 - "check-bundle.mjs"
Cohesion: 0.13
Nodes (15): catalog, cats, fail, files, free, keyRe, ADR-0005, NEXT_SERVER_APP (+7 more)

### Community 26 - "Objective: Prevent Client Exposure of Premium Sound Code in tonal/ui"
Cohesion: 0.20
Nodes (9): Step 5: Update Bundle Leak Check (`web/scripts/check-bundle.mjs`), Decision, Constraints:, Context:, Goal:, Objective: Prevent Client Exposure of Premium Sound Code in tonal/ui, Success Criteria:, Tasks: (+1 more)

### Community 27 - "6. Module specifications"
Cohesion: 0.12
Nodes (16): 6.10 Admin roles ✅, 6.11 Audit log ✅, 6.12 Team seats ✅, 6.13 Downloads and usage ✅, 6.14 Support inbox ✅, 6.15 to 6.22 "Later" modules (placeholder pages in Phase 1) ✅, 6.1 Dashboard ✅, 6.2 Users ✅ (+8 more)

### Community 29 - "Plan: keep premium sound code off the client (prompt-02)"
Cohesion: 0.29
Nodes (6): Context, Files touched, New layout, Plan: keep premium sound code off the client (prompt-02), Risks, Verification

### Community 30 - "scripts"
Cohesion: 0.29
Nodes (7): scripts, build, check:bundle, dev, render:previews, start, test:e2e

### Community 31 - "prompt-01.md"
Cohesion: 0.40
Nodes (4): Constraints:, Context:, Goal:, Tasks:

### Community 32 - "compilerOptions"
Cohesion: 0.11
Nodes (18): compilerOptions, allowJs, esModuleInterop, incremental, isolatedModules, jsx, lib, module (+10 more)

### Community 33 - "Fill-in prompt (agents-md-kit)"
Cohesion: 0.50
Nodes (3): Fill-in prompt (agents-md-kit), How to use, Prompt

### Community 34 - "sounds-premium/package.json"
Cohesion: 0.50
Nodes (3): name, private, type

### Community 36 - "Objective: Three-Tier Modern Pricing Page Design"
Cohesion: 0.33
Nodes (5): Goal:, Objective: Three-Tier Modern Pricing Page Design, Open Questions:, Role: UI/UX Designer and Frontend Developer, Success Criteria:

### Community 37 - "Grainient.tsx"
Cohesion: 0.18
Nodes (13): clamp(), compile(), DEFAULT_COLORS, Grainient(), GrainientType, link(), Program, Sample (+5 more)

### Community 41 - "ref_next"
Cohesion: 0.18
Nodes (9): nextConfig, nextConfig, metadata, PlaygroundPage(), PlaygroundClient(), metadata, SoundsPage(), SoundsClient() (+1 more)

### Community 42 - "Parts"
Cohesion: 0.19
Nodes (22): Plan: new artifact sounds + category side panel, Steps, Parts, Glossary, addLoop(), output(), playLoop(), playSound() (+14 more)

### Community 43 - "Proposed Changes"
Cohesion: 0.18
Nodes (10): 0. Plan Persistence, 1. Hide MiniPlayer on `/playground` (`web/src/App.tsx`), 2. Fix Room & Sound Layout, Sliders & Plain Language (`web/src/sections/playground/room-spectrum.tsx`), 3. Fix Control Pad Slider & Naming (`web/src/sections/playground/synth-pad.tsx`), 4. Replace Native `<select>` with Glaze `DropdownMenu` (`web/src/sections/playground/sound-browser.tsx`), 5. Fix Keyboard Waveform Overflow & Friendly Labels (`web/src/sections/playground/keyboard-sim.tsx`), Bugs & Inconsistencies Identified, Implementation Plan: Fix Playground UI Bugs, Remove Tech Jargon & Hide MiniPlayer (+2 more)

### Community 44 - "Proposed Changes"
Cohesion: 0.18
Nodes (10): 0. Plan Persistence, 1. Simplify & Tighten the Playground Shell (`web/src/sections/playground.tsx`), 2. Compact Side-by-Side Room & Wave Visualizer (`web/src/sections/playground/room-spectrum.tsx`), 3. Friendlier Interactive Control Pad (`web/src/sections/playground/synth-pad.tsx`), 4. Compact Sound Explorer (`web/src/sections/playground/sound-browser.tsx`), 5. Compact Mechanical Keyboard Tab (`web/src/sections/playground/keyboard-sim.tsx`), Goal, Implementation Plan: Compact & User-Friendly Playground (+2 more)

### Community 45 - "Proposed Changes"
Cohesion: 0.18
Nodes (10): 0. Plan Persistence (`.claude/rules/plan-before-bigger-tasks.md`), 2. Navigation & Page Routing, 3. Playground Shell & Sound Playground Tab, 4. Mechanical Keyboard Simulator Tab, 5. Documentation, Goal, Implementation Plan: Interactive Sound Playground & Mechanical Keyboard Simulator, Key Design Decisions (+2 more)

### Community 46 - "keyboard-sim.tsx"
Cohesion: 0.13
Nodes (20): DropdownMenu(), DropdownMenuContent(), DropdownMenuGroup(), DropdownMenuLabel(), DropdownMenuRadioGroup(), DropdownMenuRadioItem(), DropdownMenuSeparator(), DropdownMenuSubContent() (+12 more)

### Community 47 - "auth.tsx"
Cohesion: 0.12
Nodes (20): 0. Save Plan (per `.claude/rules/plan-before-bigger-tasks.md`), 2. Authentication Pages (Frontend Only), 3. Legal Pages (`/legal/terms` & `/legal/privacy`), 5. Pre-Production Documentation & ADR, Goal, Implementation Plan — Auth UI, Legal Pages, Server-Gated Sound Delivery, and Pre-Production Docs, Proposed Changes, Verification Plan (+12 more)

### Community 48 - "**Objective: Interactive Sound Playground and Mechanical Keyboard Simulator**"
Cohesion: 0.25
Nodes (7): **Constraints**, **Goal**, **Mechanical Keyboard Simulator**, **Objective: Interactive Sound Playground and Mechanical Keyboard Simulator**, **Sound Playground**, **Success Criteria**, **Tasks**

### Community 49 - "What Changes"
Cohesion: 0.29
Nodes (6): 1. Single Organized Top Toolbar, 2. Distraction-Free Typing Area, 3. Recessed Mechanical Keyboard Deck + Quiet Footer, Implementation Plan: Cleaner, Organized Mechanical Keyboard Layout, Verification Plan, What Changes

### Community 50 - "Implementation Plan: Sticky Bottom Footer, Tactile Sound Pads & Glowing Beat Loop"
Cohesion: 0.33
Nodes (5): 1. Stick Footer to the Bottom (`web/src/App.tsx`), 2. Engaging Sound Pads UI (`web/src/sections/playground/synth-pad.tsx`), 3. Engaging Beat Loop UI with Orb Glow (`web/src/sections/playground/synth-pad.tsx`), Implementation Plan: Sticky Bottom Footer, Tactile Sound Pads & Glowing Beat Loop, Verification Plan

### Community 51 - "tonal/ui — Admin Panel (PRE-DEVELOPMENT)"
Cohesion: 0.20
Nodes (10): 11. Open decisions (choose before Phase 2), 12. Phase 1 build order (frontend), 13. Phase 1 acceptance criteria, 1. Purpose, 2. Product facts the admin panel must reflect, 4. Modules overview, 7. Roles and permissions summary, 8. Backend requirements: data (stack not chosen) (+2 more)

### Community 52 - "Prompt 05: 150 free sounds, keyboards Pro (label-only tiers)"
Cohesion: 0.40
Nodes (4): Changes, Context, Prompt 05: 150 free sounds, keyboards Pro (label-only tiers), Verification

### Community 53 - "Implementation Plan: Show MiniPlayer Only for Sound Cards"
Cohesion: 0.50
Nodes (3): Implementation Plan: Show MiniPlayer Only for Sound Cards, Proposed Changes, Verification Plan

### Community 54 - "Implementation Plan: Remove Subtitles from Sound Pads"
Cohesion: 0.50
Nodes (3): Implementation Plan: Remove Subtitles from Sound Pads, Proposed Changes, Verification Plan

### Community 55 - "Implementation Plan: Remove Sound Explorer"
Cohesion: 0.50
Nodes (3): Implementation Plan: Remove Sound Explorer, Proposed Changes, Verification Plan

### Community 56 - "Implementation Plan: Center & Improve Readability on Glowing Sound Pads"
Cohesion: 0.50
Nodes (3): Implementation Plan: Center & Improve Readability on Glowing Sound Pads, Proposed Changes, Verification Plan

### Community 57 - "tonal-new-sounds.js"
Cohesion: 0.06
Nodes (70): air(), begin(), bell(), bowl(), chain(), chatter(), drum(), env() (+62 more)

### Community 59 - "Implementation Plan: Use Glaze UI `ScrollArea` Components"
Cohesion: 0.50
Nodes (3): Implementation Plan: Use Glaze UI `ScrollArea` Components, Proposed Changes, Verification Plan

### Community 60 - "sections/library.tsx"
Cohesion: 0.17
Nodes (15): InputGroup(), InputGroupAddon(), inputGroupAddonVariants, InputGroupButton(), inputGroupButtonVariants, InputGroupInput(), InputGroupTextarea(), Kbd() (+7 more)

### Community 61 - "ui-sounds.d.ts"
Cohesion: 0.29
Nodes (6): KeyKind, settings, SoundRow, Spatial, SynthKind, SynthSpec

### Community 62 - "ref_cn"
Cohesion: 0.73
Nodes (4): Button(), buttonVariants, Calendar(), CalendarDayButton()

### Community 63 - "Objective: Update Free Sound Tier Distribution and Pre-Production Playback Access"
Cohesion: 0.20
Nodes (9): 1. Configure Premium-Only Features and Pre-Production Access, 2. Assign 3 Free Sounds per Category (36 Categories), 3. Assign 2 Free Sounds per Category (21 Categories), Constraints:, Context:, Goal:, Objective: Update Free Sound Tier Distribution and Pre-Production Playback Access, Success Criteria: (+1 more)

### Community 64 - "Pricing page: Free, Premium, Ultra (prompt-06)"
Cohesion: 0.18
Nodes (10): 1. `web/src/sections/pricing.tsx` (new), 2. Card styles in `web/src/index.css` (small block), 3. Wire the route, 4. Docs (same change), Approach, Context, Files, Pricing page: Free, Premium, Ultra (prompt-06) (+2 more)

### Community 65 - "Pricing: moving glow border + particles on Premium and Ultra"
Cohesion: 0.18
Nodes (9): Changes, Check, Goal, Pricing: moving glow border + particles on Premium and Ultra, Approach, Check, Goal, Pricing: one wide card with tabs (Free / Premium / Ultra) (+1 more)

### Community 66 - "Data flow"
Cohesion: 0.40
Nodes (4): Changes, Goal, Plan: Navbar Light/Dark Theme Toggle with Animation, Verification

### Community 68 - "Sounds page performance"
Cohesion: 0.25
Nodes (8): Changes, Context, Sounds page performance, Steps, Verification, `web/src/App.tsx`, `web/src/components/ui/audio-waveform.tsx`, useSimulatedLevels()

### Community 69 - "Docs: multi-page documentation like nexus-ui.com/docs"
Cohesion: 0.33
Nodes (5): Changes, Checks, Docs: multi-page documentation like nexus-ui.com/docs, Goal, Not doing

### Community 70 - "Sync the sound library with reference/tonal-ui.html"
Cohesion: 0.33
Nodes (5): Changes, Check, Goal, Sync the sound library with reference/tonal-ui.html, What the comparison found (reference vs project, run in Node)

### Community 71 - "customers.spec.ts"
Cohesion: 0.38
Nodes (6): setup(), run(), actions, refresh(), Input, Staff

### Community 72 - "Implementation Plan: Match `/sounds` Sidebar Layout to `/docs`"
Cohesion: 0.50
Nodes (3): Implementation Plan: Match `/sounds` Sidebar Layout to `/docs`, Proposed Changes, Verification Plan

### Community 73 - "shared.tsx"
Cohesion: 0.12
Nodes (25): Badge(), badgeVariants, Checkbox(), Empty(), EmptyContent(), EmptyDescription(), EmptyHeader(), EmptyMedia() (+17 more)

### Community 74 - "customer-service.ts"
Cohesion: 0.14
Nodes (16): all, cents(), changePlan(), Customer, Customers, day(), find(), issue() (+8 more)

### Community 75 - "library-service.ts"
Cohesion: 0.15
Nodes (13): actions, categories, category, editors, Entry, Job, keys, Library (+5 more)

### Community 76 - "tonal/ui — Production Plan and Build Prompt"
Cohesion: 0.22
Nodes (9): 10. Acceptance criteria, 11. Honest limits, 1. What exists today, 3. Core protection decision, 5. Security checklist, 6. Legal and business checklist, 7. Product and development checklist, 8. Build order (+1 more)

### Community 77 - "console.tsx"
Cohesion: 0.09
Nodes (36): Page(), Dialog(), DialogContent(), DialogDescription(), DialogFooter(), DialogHeader(), DialogOverlay(), DialogPortal() (+28 more)

### Community 78 - "types.ts"
Cohesion: 0.10
Nodes (21): account(), actions, Alert, Conversation, Insights, issues, Message, message() (+13 more)

### Community 79 - "docs-pages.tsx"
Cohesion: 0.10
Nodes (25): 3.3 Fix Section & Component SSR / Hydration / Navigation Bugs, DocsIndexPage(), metadata, DocsSlugPage(), generateMetadata(), generateStaticParams(), Table(), TableBody() (+17 more)

### Community 80 - "insights.tsx"
Cohesion: 0.15
Nodes (15): Card(), date(), Insights(), money(), net(), Point, ranking(), Report() (+7 more)

### Community 81 - "compilerOptions"
Cohesion: 0.10
Nodes (19): compilerOptions, allowJs, esModuleInterop, incremental, isolatedModules, jsx, lib, module (+11 more)

### Community 82 - "audio-waveform.tsx"
Cohesion: 0.21
Nodes (8): AudioWaveformProps, MicrophoneStatus, VoiceOrb(), VoiceOrbProps, VoiceOrbState, cn(), Header(), HEADER_SURFACE

### Community 83 - "ScrollArea"
Cohesion: 0.33
Nodes (6): Proposed Changes, CopySnippet(), highlight(), ScrollArea(), ScrollBar(), DocsSidebar()

### Community 84 - "admin/package.json"
Cohesion: 0.15
Nodes (17): devDependencies, playwright@^1.66.0, @playwright/test@^1.66.0, @types/node@^24, @types/react@^19, @types/react-dom@^19, typescript@~6, playwright (+9 more)

### Community 85 - "mini-player.tsx"
Cohesion: 0.20
Nodes (15): AudioWaveform(), Dialog(), DialogContent(), DialogDescription(), DialogFooter(), DialogHeader(), DialogOverlay(), DialogPortal() (+7 more)

### Community 86 - "dependencies"
Cohesion: 0.12
Nodes (16): dependencies, class-variance-authority@^0.7.1, clsx@^2.1.1, @fontsource-variable/geist-mono@^5.3.0, @fontsource-variable/manrope@^5.3.0, react@^19.2.6, recharts@^3.8.0, tailwind-merge@^3.3.1 (+8 more)

### Community 87 - "customers.tsx"
Cohesion: 0.13
Nodes (21): Popover(), PopoverContent(), PopoverTrigger(), ScrollArea(), ScrollBar(), Tabs(), TabsContent(), TabsList() (+13 more)

### Community 88 - "Choice"
Cohesion: 0.24
Nodes (6): SelectContent(), SelectItem(), SelectScrollDownButton(), SelectScrollUpButton(), SelectTrigger(), SelectValue()

### Community 89 - "admin/src/components/ui/toast.tsx"
Cohesion: 0.26
Nodes (13): toast, Toast(), ToastAction(), ToastClose(), ToastContent(), ToastDescription(), Toaster(), ToastIcon() (+5 more)

### Community 90 - "5. Frontend foundations"
Cohesion: 0.33
Nodes (6): 5.1 Stack, 5.2 Layout, 5.3 Shared components, 5.4 Data layer (important for Phase 2), 5.5 Mock data rules, 5. Frontend foundations

### Community 91 - "route.ts"
Cohesion: 0.20
Nodes (11): 1. Server-Side Sound Asset Delivery & Access Seam, GET(), runtime, STORAGE_DIR, checkSoundAccess(), FREE_PREVIEW_IDS, isFreePreviewId(), isValidPreviewId() (+3 more)

### Community 92 - "Next.js App Router Migration Plan (Option A: In-Place Inside `web/`)"
Cohesion: 0.20
Nodes (9): Next.js App Router Migration Plan (Option A: In-Place Inside `web/`), Re-plan if:, Standing Constraints, Step 0: Branch & Persist Plan, Step 1: Verify Current Baseline, Step 2: Swap Build & Dependencies to Next.js (`web/`), Step 4: Create Next.js App Router Routes (`web/src/app/`), Step 6: Playwright Full-Flow E2E Suite (`web/playwright.config.ts`, `web/e2e/app.spec.ts`) (+1 more)

### Community 93 - "**Objective: Implement Authentication and Pre-Production Access Control Planning**"
Cohesion: 0.17
Nodes (11): **1. Authentication**, **2. Legal Pages**, **3. Design System Integration**, **4. Pre-Production Documentation**, **5. Backend and Database Access Control**, **Constraints**, **Context**, **Goal** (+3 more)

### Community 94 - "9. Free tier (150 sounds)"
Cohesion: 0.22
Nodes (9): 9. Free tier (150 sounds), App types (2 each), App types (3 each), Core UI (3 each), Formats (3 each), Product (3 each), Seasonal and fun (2 each), Styles (3 each, except Kids and Materials with 2) (+1 more)

### Community 95 - "export-admin-catalog.mjs"
Cohesion: 0.20
Nodes (8): categories, groups, ids, labels, local, premium, sounds, library

### Community 96 - "4. Target architecture"
Cohesion: 0.29
Nodes (7): 4.1 Code split, 4.2 Render pipeline (runs on your server or in a build step), 4.3 The premium player, 4.4 Accounts and access, 4.5 Delivery to buyers, 4.6 Website changes, 4. Target architecture

### Community 98 - "docs/README.md"
Cohesion: 0.25
Nodes (3): Deploy, Admin panel, Testing

### Community 99 - "web/src/components/ui/toast.tsx"
Cohesion: 0.29
Nodes (12): Toast(), ToastAction(), ToastClose(), ToastContent(), ToastDescription(), Toaster(), ToastIcon(), ToastList() (+4 more)

### Community 100 - "Pre-Production Access Control Plan"
Cohesion: 0.17
Nodes (10): API conventions, 1. Purpose and Context, 2.1 Authentication UI (Frontend Only), 2.2 Server-Side Sound Asset Gate, 2. Current Pre-Production Implementation, 3. Planned Backend & Database Access Control, 4. Known Pre-Production Gaps Before Launch, Planned Database Tables (Initial Pre-Production Model) (+2 more)

### Community 101 - "Proposed Changes"
Cohesion: 0.25
Nodes (7): 0. Plan Persistence, 1. Routing & Navigation (`App.tsx`, `header.tsx`, `hero.tsx`), 2. 20-Sound Random Showcase & Dedicated `/sounds` Library (`library.tsx`), 3. Documentation Updates, Implementation Plan: 20-Sound Landing Showcase & Dedicated `/sounds` Page, Proposed Changes, Verification Plan

### Community 102 - "scripts"
Cohesion: 0.29
Nodes (7): scripts, build, catalog, check:bundle, dev, start, test:e2e

### Community 103 - "progress.tsx"
Cohesion: 0.47
Nodes (3): Progress(), ProgressIndicator(), ProgressTrack()

### Community 104 - "tonal/ui Admin Panel — Phase 1 Implementation Plan"
Cohesion: 0.29
Nodes (6): 1. Goal, 2. Architecture and design, 3. Implementation sequence, 4. Data and business rules, 5. Verification and delivery, tonal/ui Admin Panel — Phase 1 Implementation Plan

### Community 105 - "Implementation Plan: 3D Tilted Card Hover Effect on Sound Cards"
Cohesion: 0.50
Nodes (3): Design & Physics (React Bits Tilted Card), Implementation Plan: 3D Tilted Card Hover Effect on Sound Cards, Verification Plan

### Community 106 - "Docs"
Cohesion: 0.33
Nodes (6): API, Architecture, Database, Docs, Guides, Other

### Community 107 - "10. Backend requirements: events, jobs and security"
Cohesion: 0.50
Nodes (4): 10.1 Payment provider events (provider not chosen: Lemon Squeezy or Paddle), 10.2 Background jobs, 10.3 Admin security, 10. Backend requirements: events, jobs and security

### Community 108 - "Setup"
Cohesion: 0.40
Nodes (5): AI agent skills, Graphify (optional): a knowledge graph of the code, Premium previews (only with the private `sounds-premium/` folder), Setup, Staff demo

### Community 109 - "app-shell.tsx"
Cohesion: 0.21
Nodes (10): Implementation Plan: Product-Focused Hero & Footer Copy, Proposed Changes, Verification Plan, 4. Header, Shell, and Footer Integration, AppShell(), FINISH_GRAINIENT, Page, pageFromPath() (+2 more)

### Community 110 - "Notices"
Cohesion: 0.50
Nodes (3): Fonts and data, Notices, Solid Glass

### Community 112 - "Implementation Plan: Declutter Library Typing Pad Switch Selectors"
Cohesion: 0.50
Nodes (3): Implementation Plan: Declutter Library Typing Pad Switch Selectors, Proposed Changes, Verification Plan

### Community 114 - "web/src/app/layout.tsx"
Cohesion: 0.18
Nodes (10): 3.1 Category Tone CSS (`web/src/lib/catalog.ts`), 3.2 Sound Context & Persistent Shell, Step 3: Fix SSR / Hydration Hazards & Build Client Shell, Data flow, metadata, RootLayout(), load(), Material (+2 more)

### Community 115 - "0005-label-only-tiers-pre-production.md"
Cohesion: 0.20
Nodes (8): 0005. Pre-production: tiers are labels; every sound plays, Consequences, Context, Decision, 0007. Pre-production: server-gated preview delivery and auth UI, Consequences, Context, Decision

### Community 116 - "3. Scope"
Cohesion: 0.50
Nodes (4): 3.1 ✅ Phase 1 frontend with mock data, 3.2 Phase 2: backend (later, stack not chosen), 3.3 Out of scope for the admin panel, 3. Scope

### Community 117 - "sound-provider.tsx"
Cohesion: 0.20
Nodes (9): DEF, Now, SoundContext, SoundContextValue, ALL, BY_KEY, CATS, ONE_SHOTS (+1 more)

### Community 118 - "0008. Separate staff demo"
Cohesion: 0.29
Nodes (4): 0008. Separate staff demo, Consequences, Context, Decision

### Community 119 - "Database schema"
Cohesion: 0.50
Nodes (3): Database schema, Rules, Tables

### Community 121 - "Architecture overview"
Cohesion: 0.67
Nodes (3): Architecture overview, External services, How the parts connect

### Community 123 - "Admin modals: visual hierarchy + Glaze calendar for dates"
Cohesion: 0.40
Nodes (4): Admin modals: visual hierarchy + Glaze calendar for dates, Checks, Deps, Per modal

### Community 125 - "2. Business model"
Cohesion: 0.40
Nodes (5): 2.1 Plans, 2.2 What each plan unlocks (by whole category), 2.3 How billing works, 2.4 Fixes needed on the pricing cards, 2. Business model

### Community 126 - "0001. Make every sound with the Web Audio API, no audio files"
Cohesion: 0.22
Nodes (7): 0001. Make every sound with the Web Audio API, no audio files, Consequences, Context, Decision, 0004. Keep premium sound code off the client; play premium sounds from previews, Consequences, Context

### Community 128 - "decisions/README.md"
Cohesion: 0.29
Nodes (5): 0006. Use Next.js App Router inside `web/` for a monolith architecture, Consequences, Context, Decision, Decisions (ADRs)

### Community 130 - "audio-analyser.ts"
Cohesion: 0.33
Nodes (6): AudioFrame, EMPTY_FREQ, EMPTY_TIME, readAudioFrame(), rms(), Tap

### Community 142 - "0002. Build the UI from Glaze UI components only"
Cohesion: 0.40
Nodes (4): 0002. Build the UI from Glaze UI components only, Consequences, Context, Decision

### Community 143 - "0003. Pick the page from the URL path instead of a router"
Cohesion: 0.50
Nodes (4): 0003. Pick the page from the URL path instead of a router, Consequences, Context, Decision

### Community 149 - "Admin panel"
Cohesion: 0.67
Nodes (3): Admin panel, Phase 2, Sound data

## Knowledge Gaps
- **7 isolated node(s):** `ADR-0005`, `ADR-0005`, `library`, `SOUNDS`, `switches` (+2 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 719 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **39 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `@breezystack/lamejs` connect `web/package.json` to `render-previews.mjs`?**
  _High betweenness centrality (0.056) - this node is a cross-community bridge._
- **What connects `ADR-0005`, `ADR-0005`, `library` to the rest of the system?**
  _7 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `index.js` be split into smaller, more focused modules?**
  _Cohesion score 0.07501194457716197 - nodes in this community are weakly interconnected._
- **Why does `tonal/ui — Admin Panel (PRE-DEVELOPMENT)` connect `tonal/ui — Admin Panel (PRE-DEVELOPMENT)` to `10. Backend requirements: events, jobs and security`, `3. Scope`, `0008. Separate staff demo`, `5. Frontend foundations`, `6. Module specifications`?**
  _High betweenness centrality (0.041) - this node is a cross-community bridge._
- **Should `synth-pad.tsx` be split into smaller, more focused modules?**
  _Cohesion score 0.09397163120567376 - nodes in this community are weakly interconnected._
- **Why does `recharts` connect `insights.tsx` to `ref_react`, `admin/package.json`, `dependencies`?**
  _High betweenness centrality (0.036) - this node is a cross-community bridge._
- **Should `hero.tsx` be split into smaller, more focused modules?**
  _Cohesion score 0.11695906432748537 - nodes in this community are weakly interconnected._