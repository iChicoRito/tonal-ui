# 0002. Build the UI from Glaze UI components only

- Status: accepted
- Date: TODO: exact date of the decision (from `prompts/prompt-01.md`)

## Context

The source artifact was styled like shadcn/ui. The landing page needed a better look with a glow effect on play, a bottom mini player and a code dialog.

## Decision

Use only Glaze UI components, copied from the local Glaze UI template into `web/src/components/ui/`. Do not create custom components, except the click glow (`web/src/components/sound-glow.tsx`, built on the Glaze `VoiceOrb`). Do not add custom CSS for now.

## Consequences

- One consistent look from the Glaze theme.
- New UI needs must first be met with existing Glaze components.
- Glaze components are copies, so updates from the template must be copied in by hand.
