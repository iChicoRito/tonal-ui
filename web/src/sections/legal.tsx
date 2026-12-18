import Link from "next/link"
import type * as React from "react"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"

type LegalSection = {
  id: string
  title: string
  body: React.ReactNode
}

function LegalLayout({
  title,
  updated,
  lead,
  sections,
  otherHref,
  otherLabel,
}: {
  title: string
  updated: string
  lead: string
  sections: LegalSection[]
  otherHref: string
  otherLabel: string
}) {
  return (
    <article className="mx-auto max-w-3xl px-4 py-14 sm:py-20">
      <header className="border-b border-border/60 pb-8">
        <Badge variant="secondary" className="mb-3">
          Legal
        </Badge>
        <h1 className="font-heading text-3xl font-semibold tracking-tight sm:text-4xl">
          {title}
        </h1>
        <p className="mt-2 text-xs text-muted-foreground">Last updated: {updated}</p>
        <p className="mt-4 text-base leading-relaxed text-muted-foreground">{lead}</p>
      </header>

      <nav aria-label="On this page" className="my-8 flex flex-wrap gap-2">
        {sections.map((s) => (
          <a
            key={s.id}
            href={`#${s.id}`}
            className="rounded-md border border-border/60 bg-card/50 px-2.5 py-1 text-xs text-muted-foreground transition-colors hover:border-border hover:text-foreground"
          >
            {s.title}
          </a>
        ))}
      </nav>

      <div className="space-y-8">
        {sections.map((s) => (
          <section key={s.id} id={s.id} className="scroll-mt-20 space-y-3 border-b border-border/40 pb-8 last:border-b-0">
            <h2 className="font-heading text-lg font-semibold tracking-tight text-foreground">
              {s.title}
            </h2>
            <div className="space-y-3 text-sm leading-relaxed text-muted-foreground">
              {s.body}
            </div>
          </section>
        ))}
      </div>

      <Card className="mt-10 bg-card/60">
        <CardContent className="flex flex-wrap items-center justify-between gap-4">
          <div className="text-sm text-muted-foreground">
            Read our{" "}
            <Link href={otherHref} className="font-medium text-foreground underline underline-offset-4 hover:text-primary">
              {otherLabel}
            </Link>{" "}
            or return to account access.
          </div>
          <div className="flex items-center gap-2">
            <Button variant="ghost" size="sm" render={<Link href="/login" />} nativeButton={false}>
              Log in
            </Button>
            <Button variant="outline" size="sm" render={<Link href="/register" />} nativeButton={false}>
              Create account
            </Button>
          </div>
        </CardContent>
      </Card>
    </article>
  )
}

const TERMS_SECTIONS: LegalSection[] = [
  {
    id: "pre-production",
    title: "1. Pre-Production Status and Acceptance",
    body: (
      <>
        <p>
          Welcome to tonal/ui. By browsing the site, playing sound previews, copying free code snippets, or creating an account when authentication launches, you agree to these Terms of Service. If you do not agree, do not use the service.
        </p>
        <p>
          tonal/ui is currently in a pre-production development phase. Features, sound availability, account flows, and commercial terms are subject to revision before general commercial release.
        </p>
      </>
    ),
  },
  {
    id: "service-overview",
    title: "2. Service Overview",
    body: (
      <p>
        tonal/ui provides a curated library of 3,000 synthesized user-interface sounds across 60 categories, alongside 150 separate keyboard switch sounds across 3 keyboard categories, a browser Playground, and developer documentation. Sounds are either synthesized in the browser via the Web Audio API or delivered as server-hosted audio previews.
      </p>
    ),
  },
  {
    id: "free-tier",
    title: "3. Free Tier Access (150 Sounds)",
    body: (
      <>
        <p>
          A selection of 150 sounds is designated as the Free tier without payment. Subject to these Terms, you may audition Free-tier sounds on the site and use the published Free-tier code snippets in personal and commercial software projects (apps, websites, and product interfaces).
        </p>
        <p>
          The remaining sounds beyond the 150 Free-tier sounds are restricted and reserved for future paid plans. During pre-production, server-side previews may remain auditionable for evaluation while backend entitlement enforcement is finalized.
        </p>
      </>
    ),
  },
  {
    id: "paid-plans",
    title: "4. Future Paid Plans",
    body: (
      <p>
        Details shown on the pricing page represent planned tiers and are not a binding offer while tonal/ui is in pre-production. Final pricing, billing cycles, refund rules, seat limits, and commercial license scopes will be published before paid checkout is enabled.
      </p>
    ),
  },
  {
    id: "restrictions",
    title: "5. Acceptable Use and Restrictions",
    body: (
      <>
        <p>You agree not to misuse tonal/ui or its audio assets. In particular, you may not:</p>
        <ul className="list-disc space-y-1.5 pl-5">
          <li>Resell, sublicense, redistribute, or package any tonal/ui sounds as a standalone sound pack, sample library, or competing UI sound service.</li>
          <li>Automate bulk scraping, crawling, or mass downloading of audio previews or API endpoints.</li>
          <li>Bypass, probe, or circumvent server-side access controls, rate limits, or preview delivery restrictions.</li>
          <li>Use tonal/ui sounds, audio previews, or synthesis recipes to train, fine-tune, or evaluate machine-learning or generative audio models.</li>
        </ul>
      </>
    ),
  },
  {
    id: "accounts",
    title: "6. Accounts and Security",
    body: (
      <p>
        When account registration and sign-in are enabled on the backend, you are responsible for providing an accurate email address, keeping your credentials confidential, and notifying us promptly of any unauthorized access to your account. We may suspend or terminate accounts that violate these Terms.
      </p>
    ),
  },
  {
    id: "intellectual-property",
    title: "7. Intellectual Property",
    body: (
      <p>
        All audio assets, synthesis engines, recipes, documentation, visual design, and branding on tonal/ui remain the intellectual property of tonal/ui and its licensors. Except for the limited usage rights expressly granted for Free-tier snippets or future paid licenses, no ownership or license is transferred to you.
      </p>
    ),
  },
  {
    id: "availability",
    title: "8. Availability and Changes",
    body: (
      <p>
        We may update, add, remove, or re-categorize sounds, endpoints, or features at any time without prior notice, especially during pre-production. We do not guarantee uninterrupted uptime or permanent availability of any pre-production feature.
      </p>
    ),
  },
  {
    id: "liability",
    title: "9. Disclaimers and Limitation of Liability",
    body: (
      <p>
        tonal/ui is provided &ldquo;as is&rdquo; and &ldquo;as available&rdquo; without warranties of any kind, whether express or implied, including merchantability, fitness for a particular purpose, or non-infringement. To the maximum extent permitted by law, tonal/ui will not be liable for any indirect, incidental, special, consequential, or punitive damages arising from your use of the service.
      </p>
    ),
  },
  {
    id: "contact",
    title: "10. Changes to Terms and Contact",
    body: (
      <p>
        We may revise these Terms from time to time by updating the &ldquo;Last updated&rdquo; date above. Continued use of tonal/ui after changes take effect constitutes acceptance of the updated Terms. For questions about these Terms, contact the tonal/ui team through the official repository or published support channels at launch.
      </p>
    ),
  },
]

const PRIVACY_SECTIONS: LegalSection[] = [
  {
    id: "overview",
    title: "1. Pre-Production Privacy Overview",
    body: (
      <p>
        This Privacy Policy explains how tonal/ui handles information when you visit the website, adjust audio preferences, and—once backend authentication is enabled—register or sign in to an account.
      </p>
    ),
  },
  {
    id: "local-storage",
    title: "2. Information Stored Locally Today",
    body: (
      <>
        <p>
          During the current pre-production phase, tonal/ui does not operate a user database or store personal account records on our servers. Audio preferences you configure (volume, pitch, spatial mode, mute state, favorite sound keys, and selected keyboard switch) are stored only in your browser&apos;s <code className="font-mono text-xs text-foreground">localStorage</code> under the key <code className="font-mono text-xs text-foreground">tonal-ui-settings</code>.
        </p>
        <p>
          You can clear these preferences at any time by using &ldquo;Reset settings&rdquo; in the Settings sheet or clearing site data in your browser.
        </p>
      </>
    ),
  },
  {
    id: "account-data",
    title: "3. Account Data Collected at Launch",
    body: (
      <>
        <p>When backend authentication and database persistence are enabled, we will collect only the minimum information needed to run your account:</p>
        <ul className="list-disc space-y-1.5 pl-5">
          <li>
            <strong className="font-medium text-foreground">Email &amp; Password Registration:</strong> your email address and a salted cryptographic hash of your password (we never store plaintext passwords).
          </li>
          <li>
            <strong className="font-medium text-foreground">Google Sign-In:</strong> your verified email address and Google account identifier provided via OAuth 2.0 when you choose &ldquo;Continue with Google&rdquo;.
          </li>
          <li>
            <strong className="font-medium text-foreground">Session &amp; Entitlement Records:</strong> session tokens (stored in HttpOnly cookies), your current access tier (Free or future paid tiers), and basic security logs (timestamps and error diagnostics) to prevent abuse.
          </li>
        </ul>
      </>
    ),
  },
  {
    id: "how-we-use",
    title: "4. How We Use Information",
    body: (
      <ul className="list-disc space-y-1.5 pl-5">
        <li>Authenticate your account and maintain active sign-in sessions.</li>
        <li>Enforce sound-tier access controls (Free vs. restricted sounds) on the server.</li>
        <li>Protect the service against scraping, unauthorized access, and abuse.</li>
        <li>Send essential account or security notices once email delivery is enabled.</li>
      </ul>
    ),
  },
  {
    id: "cookies",
    title: "5. Cookies and Browser Storage",
    body: (
      <p>
        We do not use third-party advertising cookies or cross-site tracking pixels. Once authentication is active, tonal/ui will use strictly necessary <code className="font-mono text-xs text-foreground">HttpOnly</code>, <code className="font-mono text-xs text-foreground">SameSite</code> session cookies to keep you signed in securely.
      </p>
    ),
  },
  {
    id: "third-parties",
    title: "6. Third-Party Services",
    body: (
      <p>
        If you choose to sign in with Google once OAuth is enabled, Google will authenticate your identity in accordance with Google&apos;s own privacy policy. We do not sell or rent your personal information to third parties.
      </p>
    ),
  },
  {
    id: "security-retention",
    title: "7. Data Security and Retention",
    body: (
      <p>
        We protect server-side sound assets and future account records using industry-standard transport encryption (HTTPS), salted password hashing, parameterized database queries, and least-privilege access controls. Account data will be retained only as long as your account remains active or as required by law.
      </p>
    ),
  },
  {
    id: "your-rights",
    title: "8. Your Rights and Choices",
    body: (
      <p>
        Depending on your jurisdiction, you may have the right to access, correct, export, or delete your personal account data once accounts are active. In the current pre-production phase, you have full control over your local preferences via browser site storage.
      </p>
    ),
  },
  {
    id: "children",
    title: "9. Children&apos;s Privacy",
    body: (
      <p>
        tonal/ui is intended for software developers, designers, and product teams and is not directed to children under 13 (or the minimum age required in your jurisdiction). We do not knowingly collect personal information from children.
      </p>
    ),
  },
  {
    id: "policy-updates",
    title: "10. Updates and Contact",
    body: (
      <p>
        We may update this Privacy Policy as tonal/ui moves from pre-production to production and adds backend authentication. Any updates will be posted on this page with an updated effective date.
      </p>
    ),
  },
]

export function TermsContent() {
  return (
    <LegalLayout
      title="Terms of Service"
      updated="December 17, 2026"
      lead="These Terms govern your access to the tonal/ui website, sound previews, free code snippets, and upcoming account features."
      sections={TERMS_SECTIONS}
      otherHref="/legal/privacy"
      otherLabel="Privacy Policy"
    />
  )
}

export function PrivacyContent() {
  return (
    <LegalLayout
      title="Privacy Policy"
      updated="December 17, 2026"
      lead="How tonal/ui handles local preferences today and how account data will be protected when authentication launches."
      sections={PRIVACY_SECTIONS}
      otherHref="/legal/terms"
      otherLabel="Terms of Service"
    />
  )
}
