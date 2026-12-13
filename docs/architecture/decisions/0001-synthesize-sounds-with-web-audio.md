# 0001. Make every sound with the Web Audio API, no audio files

- Status: accepted
- Date: TODO: date of the original decision (taken before this repo; came from the source Claude artifact)

## Context

The project offers thousands of UI sounds. Shipping them as audio files would mean many downloads and fixed sounds.

## Decision

All sounds are made live in the browser by `web/src/lib/ui-sounds.js` with the Web Audio API: oscillators, noise and envelopes through one shared mastering chain. The engine is copied from the source Claude artifact.

## Consequences

- No audio files to host or download; the whole library is one JavaScript file.
- Random pitch, humanize, stereo and 3D placement can change every play.
- Sound changes are code changes. They can only be checked by listening.
- When the artifact changes, the engine file is replaced from it again (see `.claude/plan/2026-12-11-new-sounds-side-panel.md`).
