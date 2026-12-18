import premiumRows from "./premium.json"
import tier from "./tier.json"

export const PREVIEW_ID_RE = /^[a-f0-9]{16}$/

const VALID_PREVIEW_IDS = new Set((premiumRows as [string, ...unknown[]][]).map((r) => r[0]))
const FREE_PREVIEW_IDS = new Set(Object.keys(tier.previews as Record<string, string>))

export type SoundAccessDecision =
  | { allowed: true; reason: "free" | "dev-bypass" }
  | { allowed: false; reason: "locked" }

/** Checks that a preview id has the expected 16-char hex shape and exists in the catalog. */
export function isValidPreviewId(id: string): boolean {
  return PREVIEW_ID_RE.test(id) && VALID_PREVIEW_IDS.has(id)
}

/** Returns true when the preview id belongs to the 150 free sounds in tier.json. */
export function isFreePreviewId(id: string): boolean {
  return FREE_PREVIEW_IDS.has(id)
}

/**
 * Server-side sound access policy.
 * - Free sounds (listed in tier.json) are always served without payment.
 * - Locked sounds are blocked (403) when TONAL_ENFORCE_LOCK=true, and remain playable in dev otherwise.
 * - Future DB integration: check the authenticated user's `user_entitlements` record here before denying.
 */
export function checkSoundAccess(id: string): SoundAccessDecision {
  if (isFreePreviewId(id)) {
    return { allowed: true, reason: "free" }
  }

  if (process.env.TONAL_ENFORCE_LOCK === "true") {
    return { allowed: false, reason: "locked" }
  }

  return { allowed: true, reason: "dev-bypass" }
}
