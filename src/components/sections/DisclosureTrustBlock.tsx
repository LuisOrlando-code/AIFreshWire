import * as React from "react"
import Link from "next/link"
import { BadgeCheck, Scale, ShieldCheck } from "lucide-react"

export function DisclosureTrustBlock() {
  return (
    <section className="rounded-lg border border-signal-cyan/20 bg-signal-cyan/10 p-5 sm:p-6">
      <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-[0.18em] text-signal-cyan">
        <ShieldCheck className="h-4 w-4" />
        Trust policy
      </div>
      <div className="mt-5 grid gap-4 md:grid-cols-3">
        <div>
          <BadgeCheck className="h-5 w-5 text-signal-green" />
          <h3 className="mt-3 font-bold text-foreground">Paid is labeled</h3>
          <p className="mt-2 text-sm leading-6 text-foreground-secondary">Sponsored, Partner Placement, and Sponsored Tool labels are visible wherever paid placement appears.</p>
        </div>
        <div>
          <Scale className="h-5 w-5 text-signal-amber" />
          <h3 className="mt-3 font-bold text-foreground">Scores are not for sale</h3>
          <p className="mt-2 text-sm leading-6 text-foreground-secondary">Signal Score and Confidence Score remain editorial and truth-layer signals.</p>
        </div>
        <div>
          <ShieldCheck className="h-5 w-5 text-signal-cyan" />
          <h3 className="mt-3 font-bold text-foreground">Sources stay visible</h3>
          <p className="mt-2 text-sm leading-6 text-foreground-secondary">Original sources remain linked so readers can inspect evidence directly.</p>
        </div>
      </div>
      <Link href="/disclosure" className="mt-5 inline-flex text-sm font-bold text-signal-cyan hover:underline">
        Read the disclosure policy
      </Link>
    </section>
  )
}
