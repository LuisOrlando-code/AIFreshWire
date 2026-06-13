import { Metadata } from "next"
import { BadgeCheck, ExternalLink, Scale, ShieldCheck } from "lucide-react"

export const metadata: Metadata = {
  title: "Disclosure Policy | AIFreshWire",
  description: "How AIFreshWire handles sponsorships, paid placements, editorial scoring, and source-backed verification.",
}

const POLICIES = [
  {
    title: "Sponsored content is labeled",
    copy: "Paid placements use labels such as Sponsored, Partner Placement, or Sponsored Tool wherever they appear.",
    icon: BadgeCheck,
  },
  {
    title: "Signal Score is not for sale",
    copy: "Signal Score remains based on editorial relevance, source quality, evidence, and impact signals. Sponsors cannot buy a higher score.",
    icon: Scale,
  },
  {
    title: "Confidence Score is not for sale",
    copy: "Confidence Score reflects source evidence and corroboration. Payment does not change confidence scoring.",
    icon: ShieldCheck,
  },
  {
    title: "Original sources stay linked",
    copy: "AIFreshWire links original sources so readers can inspect claims directly, including sponsored or partner placements.",
    icon: ExternalLink,
  },
]

export default function DisclosurePage() {
  return (
    <main className="container mx-auto max-w-5xl px-4 py-12 md:px-8">
      <header className="border-b border-border-subtle pb-8">
        <p className="text-xs font-bold uppercase tracking-[0.24em] text-signal-cyan">Disclosure Policy</p>
        <h1 className="mt-4 text-4xl font-bold leading-tight text-foreground sm:text-6xl">Trust is the business model.</h1>
        <p className="mt-5 max-w-3xl text-lg leading-8 text-foreground-secondary">
          AIFreshWire may monetize through sponsorships, paid placements, Pro products, B2B briefs, and future data access. Paid placement can buy visibility, not fake authority.
        </p>
      </header>

      <section className="mt-10 grid gap-4 md:grid-cols-2">
        {POLICIES.map(({ title, copy, icon: Icon }) => (
          <div key={title} className="glass-panel rounded-lg p-5">
            <Icon className="h-5 w-5 text-signal-cyan" />
            <h2 className="mt-4 text-xl font-bold text-foreground">{title}</h2>
            <p className="mt-2 text-sm leading-6 text-foreground-secondary">{copy}</p>
          </div>
        ))}
      </section>

      <section className="mt-10 rounded-lg border border-signal-cyan/20 bg-signal-cyan/10 p-6">
        <h2 className="text-2xl font-bold text-foreground">Editorial separation</h2>
        <p className="mt-3 text-sm leading-6 text-foreground-secondary">
          Sponsored content is separated from editorial ranking. A sponsor may appear in a labeled placement, but that placement does not alter source evidence, Signal Score, Confidence Score, or verification language.
        </p>
      </section>

      <section className="mt-6 rounded-lg border border-border-subtle bg-surface/70 p-6">
        <h2 className="text-2xl font-bold text-foreground">Market data disclaimer</h2>
        <p className="mt-3 text-sm leading-6 text-foreground-secondary">
          Market data is provided for informational purposes only and is not financial advice.
        </p>
      </section>
    </main>
  )
}
