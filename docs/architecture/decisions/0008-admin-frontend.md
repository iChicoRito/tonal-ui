# 0008. Separate staff demo

- Status: accepted
- Date: 2026-12-18

## Context

Staff need to test the workflows in [the admin brief](../../../prompts/PRE-DEVELOPMENT.md) before choosing a backend.

## Decision

Keep the public Next.js monolith from ADR 0006 intact. Run a sibling Next.js application with its own build, copied Glaze UI components and a browser-backed mock service. Export a metadata-only catalog outside the two app runtimes. Reuse the gated audio endpoint from ADR 0007.

## Consequences

The demo works independently with sample audio and fictional data. Staff UI changes cannot modify public tiers. The exported catalog and Glaze copies need explicit refreshes. This demo must stay private until server authentication and authorization exist.
