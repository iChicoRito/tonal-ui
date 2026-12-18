# Graph Report - tonal-ui-sounds  (2026-12-18)

## Corpus Check
- 201 files · ~204,847 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 15 file(s) not represented in the graph (top: .css 8, (none) 7)

## Summary
- 1556 nodes · 3134 edges · 142 communities (103 shown, 39 thin omitted)
- Extraction: 97% EXTRACTED · 3% INFERRED · 0% AMBIGUOUS · INFERRED: 107 edges (avg confidence: 0.92)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `eb15d669`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- Which skill for which task
- CLAUDE.md
- index.js
- room-spectrum.tsx
- check-claude-md.js
- NNNN. [DECISION TITLE]
- settings-sheet.tsx
- Skills and plugins
- hero.tsx
- docs-pages.tsx
- Plan before bigger tasks
- AGENTS.md
- check-work.md
- git.md
- graphify.md
- keep-it-simple.md
- plain-language.md
- decisions/README.md
- components.json
- steps
- dependencies
- sidebar.tsx
- web/package.json
- SoundShowcase
- render-previews.mjs
- check-bundle.mjs
- Objective: Prevent Client Exposure of Premium Sound Code in tonal/ui
- 6. Module specifications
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
- synth-pad.tsx
- Parts
- Proposed Changes
- Proposed Changes
- Proposed Changes
- keyboard-sim.tsx
- auth.tsx
- **Objective: Interactive Sound Playground and Mechanical Keyboard Simulator**
- What Changes
- Implementation Plan: Sticky Bottom Footer, Tactile Sound Pads & Glowing Beat Loop
- previews.ts
- Prompt 05: 150 free sounds, keyboards Pro (label-only tiers)
- Implementation Plan: Show MiniPlayer Only for Sound Cards
- Implementation Plan: Remove Subtitles from Sound Pads
- Implementation Plan: Remove Sound Explorer
- Implementation Plan: Center & Improve Readability on Glowing Sound Pads
- tonal-new-sounds.js
- ScrollArea
- sound-provider.tsx
- ui-sounds.d.ts
- toast.tsx
- Objective: Update Free Sound Tier Distribution and Pre-Production Playback Access
- Pricing page: Free, Premium, Ultra (prompt-06)
- Pricing: moving glow border + particles on Premium and Ultra
- Data flow
- 2026-12-11-sync-artifact-pos-switches.md
- Sounds page performance
- Docs: multi-page documentation like nexus-ui.com/docs
- Sync the sound library with reference/tonal-ui.html
- Implementation Plan: Product-Focused Hero & Footer Copy
- Implementation Plan: Match `/sounds` Sidebar Layout to `/docs`
- shared.tsx
- customer-service.ts
- src/library.tsx
- tonal/ui — Production Plan and Build Prompt
- console.tsx
- types.ts
- ref_next
- insights.tsx
- compilerOptions
- catalog.ts
- mini-player.tsx
- admin/package.json
- legal.tsx
- dependencies
- customers.tsx
- Button
- admin/src/components/ui/toast.tsx
- admin/src/components/ui/sheet.tsx
- route.ts
- Next.js App Router Migration Plan (Option A: In-Place Inside `web/`)
- **Objective: Implement Authentication and Pre-Production Access Control Planning**
- ref_react
- export-admin-catalog.mjs
- app-shell.tsx
- useSound
- docs/README.md
- Proposed Changes
- Pre-Production Access Control Plan
- Proposed Changes
- scripts
- matPlan
- tonal/ui Admin Panel — Phase 1 Implementation Plan
- 0008. Separate staff demo
- Docs
- 0002. Build the UI from Glaze UI components only
- Setup
- Notices
- admin/src/app/layout.tsx
- Implementation Plan: Declutter Library Typing Pad Switch Selectors
- pre-production.md
- Admin panel
- 0003. Pick the page from the URL path instead of a router
- 0005. Pre-production: tiers are labels; every sound plays
- 0006. Use Next.js App Router inside `web/` for a monolith architecture
- 0007. Pre-production: server-gated preview delivery and auth UI
- Database schema
- admin/AGENTS.md
- Architecture overview
- web/AGENTS.md
- @base-ui/react@^1.8.0
- cn@^0.4.0
- lucide-react@^1.43.0
- react@^19.2.6
- shadcn@^4.21.4
- tailwind-merge@^3.3.1
- @tailwindcss/postcss@^4
- tw-animate-css@^1.4.0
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

## God Nodes (most connected - your core abstractions)
1. `Button()` - 44 edges
2. `Button()` - 31 edges
3. `playSynth()` - 28 edges
4. `Grid()` - 24 edges
5. `KeyboardSim()` - 24 edges
6. `tone()` - 21 edges
7. `nz()` - 20 edges
8. `Library()` - 20 edges
9. `Console()` - 19 edges
10. `TypingPad()` - 19 edges

## Surprising Connections (you probably didn't know these)
- `Changes` --references--> `Prefs`  [INFERRED]
  .agents/plan/2026-12-11-navbar-theme-toggle.md → web/src/components/sound-provider.tsx
- `Context` --references--> `useSimulatedLevels()`  [INFERRED]
  .claude/plan/2026-12-11-sounds-page-perf.md → web/src/components/ui/audio-waveform.tsx
- ``web/src/components/ui/audio-waveform.tsx`` --references--> `useSimulatedLevels()`  [INFERRED]
  .claude/plan/2026-12-11-sounds-page-perf.md → web/src/components/ui/audio-waveform.tsx
- `Key Design Decisions` --references--> `output()`  [INFERRED]
  .agents/plan/2026-12-11-sound-playground-keyboard-sim.md → web/src/lib/engine-core.js
- `API conventions` --references--> `playLoop()`  [INFERRED]
  docs/api/README.md → web/src/lib/engine-core.js

## Import Cycles
- None detected.

## Communities (142 total, 39 thin omitted)

### Community 0 - "Which skill for which task"
Cohesion: 0.25
Nodes (7): Bugs and checking, Code review, Frontend and UI/UX, Help and reference, Planning and building, Which skill for which task, Writing and communication

### Community 1 - "CLAUDE.md"
Cohesion: 0.22
Nodes (8): Commands, Docs, Keeping this file small, Project, Rules, Setup, Structure, Where things go

### Community 2 - "index.js"
Cohesion: 0.08
Nodes (85): 1. Audio Engine & Real-Time Analyser, GAINS, GEN, keys, library, MATS, MSLIDE, plan() (+77 more)

### Community 3 - "room-spectrum.tsx"
Cohesion: 0.21
Nodes (16): metadata, PricingPage(), Tabs(), TabsContent(), TabsList(), tabsListVariants, TabsTrigger(), Playground() (+8 more)

### Community 5 - "NNNN. [DECISION TITLE]"
Cohesion: 0.40
Nodes (4): Consequences, Context, Decision, NNNN. [DECISION TITLE]

### Community 6 - "settings-sheet.tsx"
Cohesion: 0.18
Nodes (15): InputGroupInput(), Sheet(), SheetContent(), SheetDescription(), SheetHeader(), SheetOverlay(), SheetPortal(), SheetTitle() (+7 more)

### Community 7 - "Skills and plugins"
Cohesion: 0.50
Nodes (3): Main skills, Project skills, Skills and plugins

### Community 8 - "hero.tsx"
Cohesion: 0.12
Nodes (16): PixelBurst(), Px, SidePreset, SIDES, SoundGlow(), WALL_STYLES, AudioWaveformProps, MicrophoneStatus (+8 more)

### Community 9 - "docs-pages.tsx"
Cohesion: 0.19
Nodes (10): Table(), TableBody(), TableCell(), TableHead(), TableHeader(), TableRow(), DocSection, MAIN_GROUPS (+2 more)

### Community 17 - "decisions/README.md"
Cohesion: 0.21
Nodes (5): 0001. Make every sound with the Web Audio API, no audio files, Consequences, Context, Decision, Decisions (ADRs)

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
Cohesion: 0.08
Nodes (30): Separator(), SidebarContent(), SidebarContext, SidebarContextProps, SidebarGroup(), SidebarGroupLabel(), SidebarHeader(), SidebarInput() (+22 more)

### Community 22 - "web/package.json"
Cohesion: 0.14
Nodes (19): @breezystack/lamejs, devDependencies, @breezystack/lamejs@^1.2.7, playwright@^1.66.0, @playwright/test@^1.66.0, @types/node@^24, @types/react@^19, @types/react-dom@^19 (+11 more)

### Community 23 - "SoundShowcase"
Cohesion: 0.25
Nodes (8): Design & Physics (React Bits Tilted Card), Implementation Plan: 3D Tilted Card Hover Effect on Sound Cards, Proposed Changes, Verification Plan, `web/src/sections/library.tsx`, pickRandom(), SoundShowcase(), TiltedCard()

### Community 24 - "render-previews.mjs"
Cohesion: 0.17
Nodes (6): CATALOG, ADR-0005, openPage(), OUT, PREMIUM, ROOT

### Community 25 - "check-bundle.mjs"
Cohesion: 0.13
Nodes (15): catalog, cats, fail, files, free, keyRe, ADR-0005, NEXT_SERVER_APP (+7 more)

### Community 26 - "Objective: Prevent Client Exposure of Premium Sound Code in tonal/ui"
Cohesion: 0.33
Nodes (5): Constraints:, Context:, Goal:, Objective: Prevent Client Exposure of Premium Sound Code in tonal/ui, Success Criteria:

### Community 27 - "6. Module specifications"
Cohesion: 0.05
Nodes (40): 10.1 Payment provider events (provider not chosen: Lemon Squeezy or Paddle), 10.2 Background jobs, 10.3 Admin security, 10. Backend requirements: events, jobs and security, 11. Open decisions (choose before Phase 2), 12. Phase 1 build order (frontend), 13. Phase 1 acceptance criteria, 1. Purpose (+32 more)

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
Cohesion: 0.17
Nodes (14): clamp(), compile(), DEFAULT_COLORS, Grainient(), GrainientProps, GrainientType, link(), Program (+6 more)

### Community 41 - "synth-pad.tsx"
Cohesion: 0.14
Nodes (11): Kbd(), PadDef, PENT_SEMITONES, PITCH_LEVELS, Props, SEQ_LANES, SEQ_PRESETS, SeqLane (+3 more)

### Community 42 - "Parts"
Cohesion: 0.32
Nodes (10): Plan: new artifact sounds + category side panel, Steps, Parts, Glossary, addLoop(), playLoop(), stopAllLoops(), stopLoop() (+2 more)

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
Cohesion: 0.11
Nodes (28): Card(), DropdownMenu(), DropdownMenuContent(), DropdownMenuGroup(), DropdownMenuLabel(), DropdownMenuRadioGroup(), DropdownMenuRadioItem(), DropdownMenuSeparator() (+20 more)

### Community 47 - "auth.tsx"
Cohesion: 0.24
Nodes (12): LoginPage(), metadata, metadata, RegisterPage(), CardContent(), CardDescription(), CardFooter(), CardHeader() (+4 more)

### Community 48 - "**Objective: Interactive Sound Playground and Mechanical Keyboard Simulator**"
Cohesion: 0.25
Nodes (7): **Constraints**, **Goal**, **Mechanical Keyboard Simulator**, **Objective: Interactive Sound Playground and Mechanical Keyboard Simulator**, **Sound Playground**, **Success Criteria**, **Tasks**

### Community 49 - "What Changes"
Cohesion: 0.29
Nodes (6): 1. Single Organized Top Toolbar, 2. Distraction-Free Typing Area, 3. Recessed Mechanical Keyboard Deck + Quiet Footer, Implementation Plan: Cleaner, Organized Mechanical Keyboard Layout, Verification Plan, What Changes

### Community 50 - "Implementation Plan: Sticky Bottom Footer, Tactile Sound Pads & Glowing Beat Loop"
Cohesion: 0.33
Nodes (5): 1. Stick Footer to the Bottom (`web/src/App.tsx`), 2. Engaging Sound Pads UI (`web/src/sections/playground/synth-pad.tsx`), 3. Engaging Beat Loop UI with Orb Glow (`web/src/sections/playground/synth-pad.tsx`), Implementation Plan: Sticky Bottom Footer, Tactile Sound Pads & Glowing Beat Loop, Verification Plan

### Community 51 - "previews.ts"
Cohesion: 0.36
Nodes (9): output(), playSound(), buffers, load(), playAny(), premium(), quietest(), start() (+1 more)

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

### Community 59 - "ScrollArea"
Cohesion: 0.25
Nodes (7): Implementation Plan: Use Glaze UI `ScrollArea` Components, Proposed Changes, Verification Plan, CopySnippet(), highlight(), ScrollArea(), ScrollBar()

### Community 60 - "sound-provider.tsx"
Cohesion: 0.10
Nodes (30): 3.2 Sound Context & Persistent Shell, Data flow, RootLayout(), DEF, load(), Now, Prefs, SoundContext (+22 more)

### Community 61 - "ui-sounds.d.ts"
Cohesion: 0.33
Nodes (5): KeyKind, settings, Spatial, SynthKind, SynthSpec

### Community 62 - "toast.tsx"
Cohesion: 0.29
Nodes (12): Toast(), ToastAction(), ToastClose(), ToastContent(), ToastDescription(), Toaster(), ToastIcon(), ToastList() (+4 more)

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
Nodes (7): Changes, Context, Sounds page performance, Steps, Verification, `web/src/App.tsx`, `web/src/components/ui/audio-waveform.tsx`

### Community 69 - "Docs: multi-page documentation like nexus-ui.com/docs"
Cohesion: 0.33
Nodes (5): Changes, Checks, Docs: multi-page documentation like nexus-ui.com/docs, Goal, Not doing

### Community 70 - "Sync the sound library with reference/tonal-ui.html"
Cohesion: 0.33
Nodes (5): Changes, Check, Goal, Sync the sound library with reference/tonal-ui.html, What the comparison found (reference vs project, run in Node)

### Community 71 - "Implementation Plan: Product-Focused Hero & Footer Copy"
Cohesion: 0.50
Nodes (3): Implementation Plan: Product-Focused Hero & Footer Copy, Proposed Changes, Verification Plan

### Community 72 - "Implementation Plan: Match `/sounds` Sidebar Layout to `/docs`"
Cohesion: 0.50
Nodes (3): Implementation Plan: Match `/sounds` Sidebar Layout to `/docs`, Proposed Changes, Verification Plan

### Community 73 - "shared.tsx"
Cohesion: 0.12
Nodes (24): Badge(), badgeVariants, Button(), buttonVariants, Dialog(), DialogContent(), DialogDescription(), DialogFooter() (+16 more)

### Community 74 - "customer-service.ts"
Cohesion: 0.09
Nodes (22): setup(), run(), actions, all, cents(), changePlan(), Customer, Customers (+14 more)

### Community 75 - "src/library.tsx"
Cohesion: 0.12
Nodes (26): count(), date(), groups, Jobs(), Library(), Player(), actions, applies() (+18 more)

### Community 76 - "tonal/ui — Production Plan and Build Prompt"
Cohesion: 0.07
Nodes (30): 10. Acceptance criteria, 11. Honest limits, 1. What exists today, 2.1 Plans, 2.2 What each plan unlocks (by whole category), 2.3 How billing works, 2.4 Fixes needed on the pricing cards, 2. Business model (+22 more)

### Community 77 - "console.tsx"
Cohesion: 0.14
Nodes (26): Page(), SidebarInset(), Console(), back(), go(), reload(), switchTo(), current() (+18 more)

### Community 78 - "types.ts"
Cohesion: 0.09
Nodes (24): account(), actions, Alert, Conversation, Insights, issues, Message, message() (+16 more)

### Community 79 - "ref_next"
Cohesion: 0.12
Nodes (20): nextConfig, Implementation Plan: Distinct Sidebar Group Labels vs. Menu Items, Proposed Changes, Verification Plan, 3.3 Fix Section & Component SSR / Hydration / Navigation Bugs, nextConfig, DocsIndexPage(), metadata (+12 more)

### Community 80 - "insights.tsx"
Cohesion: 0.15
Nodes (14): Card(), Inbox(), Alerts(), date(), Insights(), money(), net(), Point (+6 more)

### Community 81 - "compilerOptions"
Cohesion: 0.10
Nodes (19): compilerOptions, allowJs, esModuleInterop, incremental, isolatedModules, jsx, lib, module (+11 more)

### Community 82 - "catalog.ts"
Cohesion: 0.12
Nodes (13): metadata, ColorTone, Cat, CAT_COLORS, CATEGORY_TONE_CSS, COUNT, FREE, FREE_PREVIEWS (+5 more)

### Community 83 - "mini-player.tsx"
Cohesion: 0.20
Nodes (15): AudioWaveform(), Dialog(), DialogContent(), DialogDescription(), DialogHeader(), DialogOverlay(), DialogPortal(), DialogTitle() (+7 more)

### Community 84 - "admin/package.json"
Cohesion: 0.15
Nodes (17): devDependencies, playwright@^1.66.0, @playwright/test@^1.66.0, @types/node@^24, @types/react@^19, @types/react-dom@^19, typescript@~6, playwright (+9 more)

### Community 85 - "legal.tsx"
Cohesion: 0.17
Nodes (14): metadata, PrivacyPage(), metadata, TermsPage(), Badge(), badgeVariants, LegalLayout(), LegalSection (+6 more)

### Community 86 - "dependencies"
Cohesion: 0.12
Nodes (16): dependencies, class-variance-authority@^0.7.1, clsx@^2.1.1, @fontsource-variable/geist-mono@^5.3.0, @fontsource-variable/manrope@^5.3.0, next@latest, react-dom@^19.2.6, recharts@^3.8.0 (+8 more)

### Community 87 - "customers.tsx"
Cohesion: 0.30
Nodes (12): Input(), Tabs(), TabsContent(), TabsList(), tabsListVariants, TabsTrigger(), Customers(), Extend() (+4 more)

### Community 88 - "Button"
Cohesion: 0.24
Nodes (9): HomeClient(), NotFound(), HomePage(), Button(), buttonVariants, DialogFooter(), Hero(), HOW (+1 more)

### Community 89 - "admin/src/components/ui/toast.tsx"
Cohesion: 0.26
Nodes (13): toast, Toast(), ToastAction(), ToastClose(), ToastContent(), ToastDescription(), Toaster(), ToastIcon() (+5 more)

### Community 90 - "admin/src/components/ui/sheet.tsx"
Cohesion: 0.27
Nodes (9): Sheet(), SheetContent(), SheetDescription(), SheetHeader(), SheetOverlay(), SheetPortal(), SheetTitle(), Sidebar() (+1 more)

### Community 91 - "route.ts"
Cohesion: 0.24
Nodes (11): 1. Server-Side Sound Asset Delivery & Access Seam, GET(), runtime, STORAGE_DIR, checkSoundAccess(), FREE_PREVIEW_IDS, isFreePreviewId(), isValidPreviewId() (+3 more)

### Community 92 - "Next.js App Router Migration Plan (Option A: In-Place Inside `web/`)"
Cohesion: 0.17
Nodes (11): 3.1 Category Tone CSS (`web/src/lib/catalog.ts`), Next.js App Router Migration Plan (Option A: In-Place Inside `web/`), Re-plan if:, Standing Constraints, Step 0: Branch & Persist Plan, Step 1: Verify Current Baseline, Step 2: Swap Build & Dependencies to Next.js (`web/`), Step 3: Fix SSR / Hydration Hazards & Build Client Shell (+3 more)

### Community 93 - "**Objective: Implement Authentication and Pre-Production Access Control Planning**"
Cohesion: 0.17
Nodes (11): **1. Authentication**, **2. Legal Pages**, **3. Design System Integration**, **4. Pre-Production Documentation**, **5. Backend and Database Access Control**, **Constraints**, **Context**, **Goal** (+3 more)

### Community 94 - "ref_react"
Cohesion: 0.29
Nodes (6): InputGroupAddon(), inputGroupAddonVariants, InputGroupButton(), inputGroupButtonVariants, Input(), Textarea()

### Community 95 - "export-admin-catalog.mjs"
Cohesion: 0.17
Nodes (8): categories, groups, ids, labels, local, premium, sounds, library

### Community 96 - "app-shell.tsx"
Cohesion: 0.29
Nodes (9): 4. Header, Shell, and Footer Integration, AppShell(), FINISH_GRAINIENT, Page, pageFromPath(), Material, Header(), HEADER_SURFACE (+1 more)

### Community 97 - "useSound"
Cohesion: 0.29
Nodes (7): metadata, PlaygroundPage(), PlaygroundClient(), metadata, SoundsPage(), SoundsClient(), useSound()

### Community 98 - "docs/README.md"
Cohesion: 0.29
Nodes (3): Deploy, Admin panel, Testing

### Community 99 - "Proposed Changes"
Cohesion: 0.22
Nodes (8): 0. Save Plan (per `.claude/rules/plan-before-bigger-tasks.md`), 2. Authentication Pages (Frontend Only), 3. Legal Pages (`/legal/terms` & `/legal/privacy`), 5. Pre-Production Documentation & ADR, Goal, Implementation Plan — Auth UI, Legal Pages, Server-Gated Sound Delivery, and Pre-Production Docs, Proposed Changes, Verification Plan

### Community 100 - "Pre-Production Access Control Plan"
Cohesion: 0.22
Nodes (9): 1. Purpose and Context, 2.1 Authentication UI (Frontend Only), 2.2 Server-Side Sound Asset Gate, 2. Current Pre-Production Implementation, 3. Planned Backend & Database Access Control, 4. Known Pre-Production Gaps Before Launch, Planned Database Tables (Initial Pre-Production Model), Pre-Production Access Control Plan (+1 more)

### Community 101 - "Proposed Changes"
Cohesion: 0.25
Nodes (7): 0. Plan Persistence, 1. Routing & Navigation (`App.tsx`, `header.tsx`, `hero.tsx`), 2. 20-Sound Random Showcase & Dedicated `/sounds` Library (`library.tsx`), 3. Documentation Updates, Implementation Plan: 20-Sound Landing Showcase & Dedicated `/sounds` Page, Proposed Changes, Verification Plan

### Community 102 - "scripts"
Cohesion: 0.29
Nodes (7): scripts, build, catalog, check:bundle, dev, start, test:e2e

### Community 103 - "matPlan"
Cohesion: 0.29
Nodes (7): Step 5: Update Bundle Leak Check (`web/scripts/check-bundle.mjs`), 0004. Keep premium sound code off the client; play premium sounds from previews, Consequences, Context, Decision, Tasks:, matPlan()

### Community 104 - "tonal/ui Admin Panel — Phase 1 Implementation Plan"
Cohesion: 0.29
Nodes (6): 1. Goal, 2. Architecture and design, 3. Implementation sequence, 4. Data and business rules, 5. Verification and delivery, tonal/ui Admin Panel — Phase 1 Implementation Plan

### Community 105 - "0008. Separate staff demo"
Cohesion: 0.33
Nodes (4): 0008. Separate staff demo, Consequences, Context, Decision

### Community 106 - "Docs"
Cohesion: 0.33
Nodes (6): API, Architecture, Database, Docs, Guides, Other

### Community 107 - "0002. Build the UI from Glaze UI components only"
Cohesion: 0.40
Nodes (4): 0002. Build the UI from Glaze UI components only, Consequences, Context, Decision

### Community 108 - "Setup"
Cohesion: 0.40
Nodes (5): AI agent skills, Graphify (optional): a knowledge graph of the code, Premium previews (only with the private `sounds-premium/` folder), Setup, Staff demo

### Community 110 - "Notices"
Cohesion: 0.50
Nodes (3): Fonts and data, Notices, Solid Glass

### Community 112 - "Implementation Plan: Declutter Library Typing Pad Switch Selectors"
Cohesion: 0.50
Nodes (3): Implementation Plan: Declutter Library Typing Pad Switch Selectors, Proposed Changes, Verification Plan

### Community 114 - "Admin panel"
Cohesion: 0.50
Nodes (4): Admin panel, Data flow, Phase 2, Sound data

### Community 115 - "0003. Pick the page from the URL path instead of a router"
Cohesion: 0.50
Nodes (4): 0003. Pick the page from the URL path instead of a router, Consequences, Context, Decision

### Community 116 - "0005. Pre-production: tiers are labels; every sound plays"
Cohesion: 0.50
Nodes (4): 0005. Pre-production: tiers are labels; every sound plays, Consequences, Context, Decision

### Community 117 - "0006. Use Next.js App Router inside `web/` for a monolith architecture"
Cohesion: 0.50
Nodes (4): 0006. Use Next.js App Router inside `web/` for a monolith architecture, Consequences, Context, Decision

### Community 118 - "0007. Pre-production: server-gated preview delivery and auth UI"
Cohesion: 0.50
Nodes (4): 0007. Pre-production: server-gated preview delivery and auth UI, Consequences, Context, Decision

### Community 119 - "Database schema"
Cohesion: 0.50
Nodes (3): Database schema, Rules, Tables

### Community 121 - "Architecture overview"
Cohesion: 0.67
Nodes (3): Architecture overview, External services, How the parts connect

## Knowledge Gaps
- **7 isolated node(s):** `ADR-0005`, `ADR-0005`, `ADR-0005`, `ADR-0005`, `library` (+2 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 704 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **39 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `premium()` connect `previews.ts` to `0005. Pre-production: tiers are labels; every sound plays`, `Parts`, `Prompt 05: 150 free sounds, keyboards Pro (label-only tiers)`?**
  _High betweenness centrality (0.073) - this node is a cross-community bridge._
- **Are the 2 inferred relationships involving `playSynth()` (e.g. with `1. Audio Engine & Real-Time Analyser` and `Parts`) actually correct?**
  _`playSynth()` has 2 INFERRED edges - model-reasoned connections that need verification._
- **What connects `ADR-0005`, `ADR-0005`, `ADR-0005` to the rest of the system?**
  _7 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `index.js` be split into smaller, more focused modules?**
  _Cohesion score 0.07501194457716197 - nodes in this community are weakly interconnected._
- **Why does `recharts` connect `insights.tsx` to `src/library.tsx`, `admin/package.json`, `dependencies`?**
  _High betweenness centrality (0.064) - this node is a cross-community bridge._
- **Should `hero.tsx` be split into smaller, more focused modules?**
  _Cohesion score 0.12333333333333334 - nodes in this community are weakly interconnected._
- **Why does `Decision` connect `0005. Pre-production: tiers are labels; every sound plays` to `previews.ts`?**
  _High betweenness centrality (0.064) - this node is a cross-community bridge._