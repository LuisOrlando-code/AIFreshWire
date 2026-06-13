import * as React from "react";
import { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, CalendarDays } from "lucide-react";

import { DailyBriefing } from "@/components/sections/DailyBriefing";
import { NewsletterSignup } from "@/components/forms/NewsletterSignup";
import { getLatestArticles } from "@/lib/data/fetchFromSupabase";
import { buildDailyBriefing } from "@/lib/intelligence/dailyBriefing";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Today's AI Brief | AIFreshWire",
  description: "Read AIFreshWire's 3-minute daily AI intelligence brief: what changed, why it matters, what is verified, and what to watch next.",
};

export default async function BriefingPage() {
  const latestArticles = await getLatestArticles(80);
  const dailyBriefItems = buildDailyBriefing(latestArticles, 5);
  const officialCount = dailyBriefItems.filter((item) => item.article.isOfficialSource || item.article.isPrimarySource).length;
  const developingCount = dailyBriefItems.filter((item) => item.verificationStatus === "developing" || item.verificationStatus === "single-source").length;

  return (
    <div className="container mx-auto max-w-6xl px-4 py-10 md:px-8">
      <header className="mb-8 border-b border-border-subtle pb-8">
        <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-signal-cyan/20 bg-signal-cyan/5 px-3 py-1 text-xs font-bold uppercase tracking-[0.18em] text-signal-cyan">
          <CalendarDays className="h-3.5 w-3.5" />
          {new Date().toLocaleDateString(undefined, { weekday: "long", month: "long", day: "numeric" })}
        </div>
        <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_320px] lg:items-end">
          <div>
            <h1 className="font-display text-4xl font-bold leading-tight text-foreground sm:text-6xl">
              Today&apos;s AI Brief
            </h1>
            <p className="mt-4 max-w-2xl text-lg leading-8 text-foreground-secondary">
              Read this in 3 minutes and understand today&apos;s AI cycle: what changed, why it matters, what is verified, and what to watch next.
            </p>
          </div>
          <div className="grid grid-cols-3 gap-3 rounded-xl border border-border-subtle bg-surface p-4">
            <Metric label="Top stories" value={dailyBriefItems.length.toString()} />
            <Metric label="Official" value={officialCount.toString()} />
            <Metric label="Developing" value={developingCount.toString()} />
          </div>
        </div>
      </header>

      <DailyBriefing items={dailyBriefItems} />

      <section className="mt-8 grid gap-5 border-t border-border-subtle pt-8 md:grid-cols-3">
        <NextStep href="/search?q=OpenAI" title="Search the terminal" body="Jump from the brief into any company, model, source, or topic." />
        <NextStep href="/companies/openai" title="Track an entity" body="Follow the latest OpenAI signals, source evidence, and watch-next items." />
        <NextStep href="/latest" title="Open latest AI news" body="Scan the full source-backed wire after the executive brief." />
      </section>

      {dailyBriefItems.length === 0 && (
        <section className="mx-auto mt-10 max-w-md rounded-xl border border-border-subtle bg-surface p-5">
          <h2 className="text-sm font-bold text-foreground">Get the daily AI brief</h2>
          <p className="mt-2 text-sm leading-6 text-foreground-secondary">
            What changed in AI today, ranked and verified before it reaches your inbox.
          </p>
          <NewsletterSignup sourcePage="briefing_empty" compact className="mt-4" />
        </section>
      )}
    </div>
  );
}

function Metric({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <p className="font-mono text-2xl font-bold text-foreground">{value}</p>
      <p className="mt-1 text-[10px] font-bold uppercase tracking-[0.14em] text-foreground-muted">{label}</p>
    </div>
  );
}

function NextStep({ href, title, body }: { href: string; title: string; body: string }) {
  return (
    <Link href={href} className="group rounded-lg border border-border-subtle bg-surface p-5 transition-colors hover:border-signal-cyan/40">
      <div className="flex items-center justify-between gap-4">
        <h2 className="font-bold text-foreground group-hover:text-signal-cyan">{title}</h2>
        <ArrowRight className="h-4 w-4 text-foreground-muted group-hover:text-signal-cyan" />
      </div>
      <p className="mt-2 text-sm leading-6 text-foreground-secondary">{body}</p>
    </Link>
  );
}
