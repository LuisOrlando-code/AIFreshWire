import * as React from "react";
import Link from "next/link";
import { ArrowRight, ExternalLink, Radio } from "lucide-react";

import { ScoreBadge } from "@/components/cards/ScoreBadge";
import { VerificationBadge } from "@/components/cards/VerificationBadge";
import { NewsletterSignup } from "@/components/forms/NewsletterSignup";
import { buildEntityPageData, EntityDefinition } from "@/lib/intelligence/entityGraph";
import { AiNewsArticle } from "@/lib/types/ai-news";

export function EntityIntelligencePage({ entity, articles }: { entity: EntityDefinition; articles: AiNewsArticle[] }) {
  const data = buildEntityPageData(entity, articles);

  return (
    <div className="container mx-auto max-w-6xl px-4 py-10 md:px-8">
      <header className="border-b border-border-subtle pb-8">
        <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-signal-cyan/20 bg-signal-cyan/5 px-3 py-1 text-xs font-bold uppercase tracking-[0.18em] text-signal-cyan">
          <Radio className="h-3.5 w-3.5" />
          {entity.kind} intelligence
        </div>
        <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_360px] lg:items-end">
          <div>
            <h1 className="font-display text-4xl font-bold text-foreground sm:text-6xl">{entity.name}</h1>
            <p className="mt-4 max-w-2xl text-lg leading-8 text-foreground-secondary">{entity.summary}</p>
          </div>
          <div className="grid grid-cols-3 gap-3 rounded-xl border border-border-subtle bg-surface p-4">
            <Metric label="24h signals" value={data.signalTrend.stories24h.toString()} />
            <Metric label="Official" value={data.signalTrend.officialUpdates.toString()} />
            <Metric label="Avg Signal" value={data.signalTrend.averageSignal.toString()} />
          </div>
        </div>
      </header>

      <main className="mt-8 grid gap-8 lg:grid-cols-[minmax(0,1fr)_340px]">
        <div className="space-y-8">
          {data.topStory ? (
            <section className="rounded-xl border border-signal-cyan/30 bg-[linear-gradient(135deg,rgba(0,229,255,0.10),rgba(17,24,29,0.88)_45%,rgba(5,6,8,0.98))] p-5 sm:p-6">
              <p className="text-xs font-bold uppercase tracking-[0.18em] text-signal-cyan">Top story this week</p>
              <h2 className="mt-3 font-display text-2xl font-bold leading-tight text-foreground sm:text-3xl">
                <Link href={`/article/${data.topStory.slug}`} className="hover:text-signal-cyan">
                  {data.topStory.title}
                </Link>
              </h2>
              <p className="mt-3 text-sm leading-7 text-foreground-secondary">
                {data.topStoryIntelligence?.whyItMatters || data.topStory.dek || data.topStory.summary}
              </p>
              <div className="mt-4 flex flex-wrap items-center gap-2">
                <VerificationBadge status={data.topStory.verificationStatus} />
                <ScoreBadge type="signal" score={data.topStory.signalScore} />
                <ScoreBadge type="confidence" score={data.topStory.confidenceScore} />
              </div>
              <div className="mt-5 flex flex-wrap items-center gap-4 border-t border-border-subtle pt-4 text-xs text-foreground-muted">
                <span>{data.topStory.sourceName}</span>
                <a href={data.topStory.sourceUrl || data.topStory.url} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 hover:text-signal-cyan">
                  Original source <ExternalLink className="h-3.5 w-3.5" />
                </a>
              </div>
            </section>
          ) : (
            <section className="rounded-xl border border-border-subtle bg-surface p-8 text-center">
              <h2 className="text-2xl font-bold text-foreground">No current source-backed signals</h2>
              <p className="mx-auto mt-2 max-w-md text-sm text-foreground-secondary">
                AIFreshWire has not detected a homepage-grade signal for {entity.name} yet.
              </p>
              <Link href={`/search?q=${encodeURIComponent(entity.name)}`} className="mt-5 inline-flex items-center gap-2 text-sm font-bold text-signal-cyan hover:underline">
                Search adjacent signals <ArrowRight className="h-4 w-4" />
              </Link>
            </section>
          )}

          <section>
            <div className="mb-4 flex items-end justify-between gap-4">
              <div>
                <p className="text-xs font-bold uppercase tracking-[0.18em] text-signal-cyan">Latest stories</p>
                <h2 className="mt-2 text-2xl font-bold text-foreground">Source evidence stream</h2>
              </div>
              <Link href={`/search?q=${encodeURIComponent(entity.name)}`} className="text-sm font-bold text-signal-cyan hover:underline">
                Search terminal
              </Link>
            </div>
            <div className="grid gap-4">
              {data.latestStories.slice(0, 10).map((article) => (
                <article key={article.id} className="rounded-lg border border-border-subtle bg-surface p-4">
                  <div className="mb-2 flex flex-wrap items-center gap-2">
                    <span className="rounded bg-signal-cyan/10 px-2 py-1 text-[10px] font-bold uppercase tracking-[0.14em] text-signal-cyan">{article.category}</span>
                    <VerificationBadge status={article.verificationStatus} />
                  </div>
                  <h3 className="font-bold leading-snug text-foreground">
                    <Link href={`/article/${article.slug}`} className="hover:text-signal-cyan">{article.title}</Link>
                  </h3>
                  <p className="mt-2 line-clamp-2 text-sm leading-6 text-foreground-secondary">{article.dek || article.summary}</p>
                  <div className="mt-3 flex flex-wrap items-center justify-between gap-3 text-xs text-foreground-muted">
                    <span>{article.sourceName}</span>
                    <span>{new Date(article.publishedAt).toLocaleDateString()}</span>
                  </div>
                </article>
              ))}
            </div>
          </section>
        </div>

        <aside className="space-y-5 lg:sticky lg:top-24 lg:self-start">
          <Panel title="What to watch next">
            <ul className="space-y-2">
              {entity.watchNext.map((item) => (
                <li key={item} className="flex gap-2 text-sm leading-6 text-foreground-secondary">
                  <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-signal-cyan" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </Panel>

          <Panel title="Related intelligence">
            <div className="flex flex-wrap gap-2">
              {data.related.length > 0 ? data.related.map((related) => (
                <Link key={related.slug} href={`/${related.kind === "topic" ? "topics" : related.kind === "company" ? "companies" : "models"}/${related.slug}`} className="rounded border border-border-subtle bg-background px-2.5 py-1 text-xs text-foreground-secondary hover:border-signal-cyan/40 hover:text-signal-cyan">
                  {related.name}
                </Link>
              )) : (
                <p className="text-sm text-foreground-secondary">Related entities will appear as source-backed stories connect.</p>
              )}
            </div>
          </Panel>

          <Panel title="Daily email">
            <p className="text-sm leading-6 text-foreground-secondary">
              Track {entity.name} inside the daily AI brief.
            </p>
            <NewsletterSignup sourcePage={`entity:${entity.slug}`} compact className="mt-4" />
          </Panel>
        </aside>
      </main>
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

function Panel({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="rounded-xl border border-border-subtle bg-surface p-5">
      <h2 className="text-xs font-bold uppercase tracking-[0.18em] text-foreground-muted">{title}</h2>
      <div className="mt-3">{children}</div>
    </section>
  );
}
