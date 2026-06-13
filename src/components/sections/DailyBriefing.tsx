import * as React from "react";
import Link from "next/link";
import { ArrowRight, ExternalLink, Radio, ShieldCheck } from "lucide-react";

import { ScoreBadge } from "@/components/cards/ScoreBadge";
import { VerificationBadge } from "@/components/cards/VerificationBadge";
import { NewsletterSignup } from "@/components/forms/NewsletterSignup";
import { DailyBriefItem } from "@/lib/intelligence/dailyBriefing";

type DailyBriefingProps = {
  items: DailyBriefItem[];
  compact?: boolean;
};

export function DailyBriefing({ items, compact = false }: DailyBriefingProps) {
  if (!items || items.length === 0) {
    return (
      <section className="rounded-xl border border-border-subtle bg-surface p-8 text-center">
        <Radio className="mx-auto h-8 w-8 text-foreground-muted" />
        <h2 className="mt-4 text-2xl font-bold text-foreground">No daily brief is ready yet</h2>
        <p className="mx-auto mt-2 max-w-md text-sm text-foreground-secondary">
          AIFreshWire is waiting for source-backed AI signals before publishing today&apos;s executive brief.
        </p>
      </section>
    );
  }

  const lead = items[0];
  const rest = items.slice(1);

  return (
    <section className={compact ? "py-8 min-h-[1200px] lg:min-h-[500px]" : "py-10 min-h-[1400px] lg:min-h-[600px]"}>
      <div className="mb-6 flex flex-col gap-4 border-b border-border-subtle pb-6 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <div className="inline-flex items-center gap-2 rounded-full border border-signal-cyan/25 bg-signal-cyan/10 px-3 py-1 text-[11px] font-bold uppercase tracking-[0.18em] text-signal-cyan">
            <ShieldCheck className="h-3.5 w-3.5" />
            Daily intelligence brief
          </div>
          <h2 className="mt-4 font-display text-3xl font-bold text-foreground sm:text-4xl">
            Top 5 Things That Changed in AI
          </h2>
          <p className="mt-3 max-w-2xl text-sm leading-6 text-foreground-secondary">
            Read this in 3 minutes: what changed, why it matters, what is verified, and what to watch next.
          </p>
        </div>
        <Link
          href="/briefing"
          className="inline-flex items-center gap-2 text-sm font-bold text-signal-cyan hover:underline"
        >
          Open full briefing
          <ArrowRight className="h-4 w-4" />
        </Link>
      </div>

      <div className="grid gap-5 lg:grid-cols-[minmax(0,1.45fr)_minmax(320px,0.8fr)]">
        <BriefItemCard item={lead} featured />
        <div className="grid gap-3">
          {rest.map((item) => (
            <BriefItemCard key={item.id} item={item} />
          ))}
        </div>
      </div>

      {!compact && (
        <div className="mt-8 rounded-xl border border-signal-cyan/20 bg-signal-cyan/10 p-5">
          <h3 className="text-sm font-bold uppercase tracking-[0.18em] text-signal-cyan">Get tomorrow&apos;s brief</h3>
          <p className="mt-2 text-sm leading-6 text-foreground-secondary">
            One daily email with the top AI changes, source confidence, claim status, and watch-next signals.
          </p>
          <NewsletterSignup sourcePage="daily_briefing" className="mt-4 max-w-xl" />
        </div>
      )}
    </section>
  );
}

function BriefItemCard({ item, featured = false }: { item: DailyBriefItem; featured?: boolean }) {
  return (
    <article className={featured
      ? "rounded-xl border border-signal-cyan/30 bg-[linear-gradient(135deg,rgba(0,229,255,0.14),rgba(17,24,29,0.9)_45%,rgba(5,6,8,0.98))] p-5 shadow-2xl shadow-black/25 sm:p-7"
      : "rounded-lg border border-border-subtle bg-surface/75 p-4"
    }>
      <div className="mb-4 flex flex-wrap items-center gap-2">
        <span className="rounded bg-signal-cyan px-2 py-1 font-mono text-[11px] font-bold text-background">
          #{item.rank}
        </span>
        <VerificationBadge status={item.verificationStatus} />
        <ScoreBadge type="signal" score={item.signalScore} />
        <ScoreBadge type="confidence" score={item.sourceConfidence} />
      </div>

      <h3 className={featured ? "font-display text-2xl font-bold leading-tight text-foreground sm:text-3xl" : "text-base font-bold leading-snug text-foreground"}>
        <Link href={`/article/${item.article.slug}`} className="hover:text-signal-cyan">
          {item.title}
        </Link>
      </h3>

      <p className={featured ? "mt-4 text-base leading-7 text-foreground-secondary" : "mt-2 text-sm leading-6 text-foreground-secondary"}>
        {item.summary}
      </p>

      {featured ? (
        <div className="mt-5 grid gap-3 sm:grid-cols-2">
          <InsightBlock label="What changed" value={item.whatChanged.replace(/^What changed:\s*/i, "")} />
          <InsightBlock label="Why it matters" value={item.whyItMatters} />
          <ListBlock label="What to watch next" items={item.whatToWatchNext.slice(0, 3)} />
          <InsightBlock label="Source evidence" value={`${item.primarySourceName} with ${item.sourceCount} tracked source${item.sourceCount === 1 ? "" : "s"}.`} />
        </div>
      ) : (
        <p className="mt-3 rounded-md border border-border-subtle bg-background/40 px-3 py-2 text-sm leading-6 text-foreground-secondary">
          <span className="font-bold text-foreground">Why it matters: </span>
          {item.whyItMatters}
        </p>
      )}

      <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-border-subtle pt-4">
        <span className="text-xs text-foreground-muted">
          {item.primarySourceName} / {item.sourceCount} source{item.sourceCount === 1 ? "" : "s"}
        </span>
        <a
          href={item.primarySourceUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-[0.12em] text-foreground-muted hover:text-signal-cyan"
        >
          Original
          <ExternalLink className="h-3.5 w-3.5" />
        </a>
      </div>
    </article>
  );
}

function InsightBlock({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-md border border-border-subtle bg-background/45 p-3">
      <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-foreground-muted">{label}</p>
      <p className="mt-1 text-sm leading-6 text-foreground-secondary">{value}</p>
    </div>
  );
}

function ListBlock({ label, items }: { label: string; items: string[] }) {
  if (!items.length) return null;

  return (
    <div className="rounded-md border border-border-subtle bg-background/45 p-3">
      <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-foreground-muted">{label}</p>
      <div className="mt-2 flex flex-wrap gap-2">
        {items.map((item) => (
          <span key={item} className="rounded border border-border-subtle bg-surface px-2 py-1 text-[11px] text-foreground-secondary">
            {item}
          </span>
        ))}
      </div>
    </div>
  );
}
