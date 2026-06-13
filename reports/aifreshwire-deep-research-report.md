# AIFreshWire SEO Ranking Analysis and 90-Day Roadmap

## Executive Summary

**Verdict:** AIFreshWire is promising, differentiated, and already more structured than a typical early-stage AI news product, but it is **not yet fully search-competitive for non-brand head terms**. The strongest positives are already visible: the site has clear section architecture across models, companies, research, tools, policy, funding, daily briefing, Pro, and enterprise intelligence; its messaging is distinct; and the product repeatedly emphasizes source evidence, Signal Score, Confidence Score, and editorial separation in ways that can become trust assets if formalized further. citeturn35view0turn26view0turn27view0turn27view1turn27view2turn27view3turn27view4turn38view0turn38view1turn38view3turn39view0

The main blockers are also clear. Internal search URLs are publicly crawlable and query-parameterized, while Google recommends using `noindex` when you don’t want pages appearing in Search, and robots.txt alone is not sufficient because disallowed pages can still be indexed if linked elsewhere. Google also treats page experience as relevant to Search, and your desktop Lighthouse capture shows the one serious performance issue is **CLS 0.39**, far above Google’s recommended **<0.1** threshold; by contrast, your FCP, LCP, and TBT are already strong. On the content side, public feeds currently allow too much low-confidence GitHub-style repo chatter into surfaces that should look editorial and high-signal, and several section pages show taxonomy drift that weakens topical clarity. citeturn16search2turn16search15turn16search7turn32search6turn35view1turn26view0turn27view0turn27view2turn27view4

If I were prioritizing purely for rank lift and launch credibility, I would do five things first: **canonical domain and indexing control**, **search-page noindex/canonical rules**, **CLS and third-party widget stabilization**, **official-first/high-confidence defaults on public feeds**, and **richer article pages with Article/Organization/WebSite/Breadcrumb schema**. After that, the real moat is not “more AI news,” but **entity hubs, methodology pages, and repeatable reference assets** that make AIFreshWire the best place to verify what changed in AI and why it matters. Google’s current guidance still centers helpful, people-first content, transparent site identity, crawlable links, and structured data that helps Search understand the site. citeturn31search0turn31search4turn19search8turn23search1turn23search4turn19search3turn23search2

## Scope and Limitations

This analysis is based on a rendered crawl of the live custom-domain site, including the homepage, major section pages, daily briefing, Pro, enterprise brief, disclosure, contact, creators, internal search, and representative article pages, plus the PageSpeed/Lighthouse screenshots you provided and official documentation from Google Search Central, Chrome/web.dev, MDN, and Next.js. citeturn35view0turn35view1turn38view0turn38view1turn38view2turn38view3turn38view4turn38view5turn39view0turn30view0turn30view1turn30view2

Several items are **not directly verifiable** from the rendered crawl alone: raw `<meta name="description">`, `<link rel="canonical">`, explicit `noindex` directives, JSON-LD payloads, `robots.txt`, `sitemap.xml`, and live security headers. Search Console, GA4, server logs, and a commercial backlink index were also unavailable. For that reason, I treat those items as **unverified** rather than assuming they are correct, and I include a direct validation checklist later in this report. Google’s own documentation supports using Search Console, sitemap submission, URL inspection, and Rich Results validation for exactly these checks. citeturn21search3turn21search19turn21search1turn24search17

One more limitation matters operationally: the Lighthouse screenshots you shared were captured on the previous Vercel domain, not the final custom domain, so the performance conclusions are **directionally reliable** but should be rerun on the custom domain before closing work. The broad diagnosis is still useful because the issues shown—CLS, footer/font shift, TradingView dependency chain, and response latency—are code- and layout-level issues, not just hostname issues.

## Findings

AIFreshWire’s core information architecture is good. The homepage and main sections are obvious, crawlable, and semantically aligned with search intent: homepage for broad AI-news intent, `/latest` for chronological updates, `/briefing` for brief-format intent, `/models`, `/companies`, `/research`, `/tools`, `/policy`, and `/funding` for topic clusters, `/pro` for commercial intent, and `/intelligence-brief` for enterprise/B2B intent. That is the right skeleton for an AI publisher. Google’s link guidance emphasizes crawlable internal links and meaningful anchor text, and AIFreshWire does expose both the major taxonomic paths and article-level links throughout the site. citeturn35view0turn35view1turn38view0turn26view0turn27view0turn27view1turn27view2turn27view3turn27view4turn38view1turn38view3turn19search8

The page titles and H1s are mostly strong. The homepage title is broad and keyword-rich; `/models`, `/companies`, `/research`, `/tools`, `/policy`, and `/funding` all use clean, intent-matching page titles; and `/briefing` is probably your best current page-to-intent match. Google’s guidance on title links and snippets is clear that unique, descriptive titles and good page summaries improve how Search understands and presents pages, even though Google may rewrite elements when it thinks another source is more accurate. citeturn35view0turn35view1turn38view0turn26view0turn27view0turn27view1turn27view2turn27view3turn27view4turn19search0turn19search1

The table below reflects the rendered crawl of key pages. “Not directly verifiable here” means the rendered crawl did not expose the raw head/source needed to prove the tag live, not that the tag is necessarily missing. citeturn35view0turn35view1turn38view0turn38view1turn26view0turn27view0turn27view1turn38view2turn30view0turn39view0

| Page | Observed title | Observed H1 | Meta description | Canonical | Indexable | Schema present | Status |
|---|---|---|---|---|---|---|---|
| `/` | `AIFreshWire — Latest AI News, Model Releases, Research & Policy` | `Latest AI News, Ranked by What Matters` | Not directly verifiable here | Not directly verifiable here | Likely yes | Not directly verifiable here | Strong positioning page |
| `/latest` | `Latest AI News \| AIFreshWire` | `Latest AI News` | Not directly verifiable here | Not directly verifiable here | Likely yes | Not directly verifiable here | Strong keyword fit, but feed quality needs tightening |
| `/briefing` | `Today's AI Brief \| AIFreshWire` | `Today's AI Brief` | Not directly verifiable here | Not directly verifiable here | Likely yes | Not directly verifiable here | Best intent/page fit for “AI brief” |
| `/pro` | `AIFreshWire Pro` | `Deeper AI signal for people who need to move faster.` | Not directly verifiable here | Not directly verifiable here | Likely yes | Not directly verifiable here | Commercial page is currently thin |
| `/models` | `AI Model Releases & Updates \| AIFreshWire` | `Model Releases & Updates` | Not directly verifiable here | Not directly verifiable here | Likely yes | Not directly verifiable here | Good keywording; public feed quality issue |
| `/companies` | `AI Company News \| AIFreshWire` | `AI Company Movements` | Not directly verifiable here | Not directly verifiable here | Likely yes | Not directly verifiable here | Taxonomy drift visible |
| `/research` | `AI Research News & Papers \| AIFreshWire` | `AI Research & Breakthroughs` | Not directly verifiable here | Not directly verifiable here | Likely yes | Not directly verifiable here | Strong cluster page |
| `/search` | `Search AI News \| AIFreshWire` | `Search AI News` | Not directly verifiable here | Not directly verifiable here | **Should be noindex** | Not directly verifiable here | Internal search page risk |
| `/search?q=Nvidia` | `Search AI News \| AIFreshWire` | `Search AI News` | Not directly verifiable here | Not directly verifiable here | **Should be noindex** | Not directly verifiable here | Query pages appear duplicate/generic |
| `/article/...` sample | Unique article title | Matching article H1 | Not directly verifiable here | Not directly verifiable here | Likely yes | Not directly verifiable here | Good template, but too concise/formulaic |
| `/disclosure` | `Disclosure Policy \| AIFreshWire` | `Trust is the business model.` | Not directly verifiable here | Not directly verifiable here | Likely yes | Not directly verifiable here | Positive trust asset |

The most important technical SEO risk is **internal search and parameterized search results**. The plain `/search` page is public and query pages like `/search?q=Nvidia` are also renderable; those query pages keep the same generic title and H1 rather than becoming robust dedicated entity hubs. Google’s own documentation gives you two relevant rules here: use `noindex` to keep pages out of Search, and remember that robots.txt alone does not guarantee deindexation. In practice, AIFreshWire should either **(a)** noindex internal search completely, or **(b)** replace high-value recurring search filters with real, indexable entity/topic hub pages. Right now the site sits in the dangerous middle: crawlable enough to create index bloat, but not differentiated enough to deserve indexation. citeturn38view2turn15view0turn15view1turn15view2turn16search2turn16search15turn18search0

The feed-quality problem is real, and it is not cosmetic. On the homepage preview and `/latest`, visible public inventory includes entries such as `Widthtrutally/ollama-chat-2026 released an update`, `launchapp-dev/animus-cli released an update`, and `no-problem-dev/swift-llm-cloud released an update`, often labeled low confidence or developer single-source items. On `/models`, the same pattern continues. That makes the product feel noisy, and it also weakens query-intent alignment for a search engine trying to understand whether this is an authoritative AI news site or a repo-watch firehose. The editorial fix is straightforward: **public defaults should be Official + Verified/Developing + higher-confidence**, with GitHub/developer chatter moved to a clearly separate “Repo Radar” or hidden behind an opt-in filter. citeturn35view0turn35view1turn26view0

A second content-quality problem is **taxonomy drift**. The `/companies` page leads with an NVIDIA benchmark/research item; `/tools` leads with an arXiv-style research item; `/funding` leads with a policy/government-order story. This is not fatal, but it is enough to blur topical authority. If the section title says “AI Company Movements,” “AI Tools & Frameworks,” or “AI Funding & Markets,” the first screen of content needs to match that promise tightly, because Google still uses headings and page body relevance to assess topical fit. Your classifiers and editorial rules need a stricter “primary intent” system so each section page is unmistakably about its own keyword cluster. citeturn27view0turn27view2turn27view4turn25search10

The article template is both a strength and a weakness. The strength is obvious: each article has a unique title/H1, a clear “Source Evidence” block, a structured summary format, source linkouts, claim-status language, and a transparent “Source Integrity” statement explaining that AIFreshWire synthesizes tracked sources rather than claiming original reporting. That is a strong product truth. The weakness is that the pages are still **very short, very templated, and often repetitive**, with visible duplication between the intro and “What Changed,” almost no visible human byline, and no visible AIFreshWire publish/update stamp near the headline. Google’s helpful-content guidance now lives inside core ranking systems, so concise machine-like summaries without additional context, comparison, or editorial insight are unlikely to outrank bigger publishers consistently. These pages need more original value: evidence excerpts, corroboration status, competitor comparison, timeline, “what changed vs previous release,” source-history deltas, and visible editor/reviewer information. citeturn30view0turn30view1turn30view2turn31search0turn31search4

On trust, the site is doing some things right already. The disclosure page is unusually crisp and useful: it explicitly states that paid placement cannot buy fake authority, that Signal Score and Confidence Score are not for sale, and that original sources stay linked. The contact page is clear. The creators page is commercially useful. The site name is consistent. These are positives. What is still missing from a publisher-authority standpoint is a fuller **About / Editorial Team / Methodology / Corrections / How Verification Works** stack, ideally joined to creator or editor profile pages. Google’s site-name guidance explicitly says WebSite structured data is the most important way to indicate site-name preference, and Organization structured data helps Google understand the organization, logo, and identity of the publisher. citeturn39view0turn38view4turn38view5turn23search4turn23search1

On structured data, the highest-value implementation order is: **WebSite** on the homepage for site name, **Organization** on the homepage for publisher identity and logo, **Article** on article pages, and **BreadcrumbList** on category and article pages. Do **not** spend cycles on FAQ rich results: Google says FAQ rich results stopped appearing in Search in May 2026. Also, if you were considering SearchAction because `/search?q=` works, this is now low priority for SEO visibility because Google removed the Sitelinks Search Box visual element in late 2024. Keep WebSite schema for identity; don’t expect a search-box SERP feature from it. citeturn23search4turn23search1turn19search3turn23search2turn24search14turn24search0

Performance is a **secondary** SEO problem on AIFreshWire, but CLS is a **primary** UX problem. Your desktop Lighthouse screenshots show excellent FCP (0.3s), strong LCP (0.6s), and low TBT (30ms), which means the site is not fundamentally slow to paint. The performance score is pulled down mainly by **CLS 0.39**, and Google’s guidance is explicit that good CLS should be **under 0.1**. Your screenshots localize the main shift to the footer, web fonts, and the TradingView dependency chain. The practical fix sequence is simple: reserve stable dimensions for shifting components, use font metrics and `font-display` behavior that prevents relayout, keep the footer from popping after hydration, give the TradingView widget a fixed container, lazy-load it below the fold, and remove unused preconnects. Render-blocking CSS and a little legacy JS exist, but they are minor compared with the layout instability. citeturn32search6turn32search5turn33search0turn34search0

Mobile-first readiness must be treated as a live priority because Google indexes and ranks the mobile version of content. I could not verify your live mobile PSI or field data in this audit, so I would not over-read the desktop screenshot. The safe conclusion is: the content architecture looks mobile-viable, but the same CLS sources—footer, fonts, and embeds—often get worse on mobile, not better. Rerun Lighthouse and PageSpeed on the custom domain with mobile emulation immediately after any layout change. citeturn20search0turn32search8

On images, brand assets, and social metadata, the crawl confirms the site has a strong homepage title and clear brand language, but it does **not** directly prove that your OG image, Twitter card, favicon, or icon files are live and crawlable. Google’s favicon guidance is now specific: square aspect ratio, crawlable, stable URL, and preferably larger than 48×48. Next.js supports metadata, OG images, and icon file conventions cleanly through the App Router. That means this is easy to make correct if it isn’t already. The validation later in this report should treat these as launch-critical presentation checks, even though they are not the main ranking lever. citeturn20search3turn22search3turn22search7

## Competitor and Content Gap

The competitive landscape says AIFreshWire should **not** try to win by becoming a generic broad AI-news site. The best route is to win the narrower positioning of **verified AI signal**. Competitors that already own attention have either scale, recurring audience, or structured reference data. TLDR AI wins with speed and a simple promise of “keep up with AI in 5 minutes,” already at a very large audience. The Rundown AI wins with a bigger media machine—articles, guides, tools, courses, workshops, and exclusives—plus a 2M+ audience. Artificial Analysis wins the structured-reference layer with independent AI benchmarking, rankings, and up-to-date model/API information. AIFreshWire’s moat is different: source integrity, confidence scoring, and fast interpretation of what changed. That moat needs to be made unmistakably visible and indexable. citeturn11view2turn11view0turn9search2

The competitor comparison below is based on those public properties. citeturn11view2turn11view0turn9search2

| Competitor | Observed strengths | Gap vs AIFreshWire | What to emulate |
|---|---|---|---|
| TLDR AI | Simple, memorable promise; free daily email; very large subscriber base | Strong habit loop and brand familiarity | Archive depth, consistent issue pages, concise recurring format |
| The Rundown AI | 2M+ readers, broad content system, latest articles, guides, tools, courses, exclusives | Much broader topical authority and brand surface area | Multi-format content flywheel, evergreen guides, stronger trust/brand scale |
| Artificial Analysis | Independent benchmarking, rankings, model/provider reference content | Structured reference assets are more linkable and citation-friendly | Benchmark pages, comparison tables, provider/model hubs, reference-style pages |

AIFreshWire’s content roadmap should therefore split into three layers. **Layer one** is the existing news and briefing engine: homepage, latest feed, and daily brief. **Layer two** should be topic and entity hubs: OpenAI news, Anthropic news, Nvidia AI news, Claude releases, Gemini releases, AI policy tracker, AI funding tracker, top benchmarks, top source pages. **Layer three** should be evergreen methodology and reference pages: “How Signal Score works,” “How Source Confidence works,” “What counts as verified,” “How AIFreshWire handles sponsorships,” “Model release tracker,” and “AI regulation timeline.” Google’s people-first and structured-data guidance both reward pages that are useful, explicit, and easy to understand. citeturn35view0turn35view1turn38view0turn39view0turn31search0turn23search0

The most obvious keyword-intent mapping is already available to you:

- **“latest AI news,” “AI news today,” “AI developments today”** → homepage and `/latest`
- **“AI brief,” “daily AI briefing,” “top AI stories today”** → `/briefing`
- **“AI model releases,” “AI model updates”** → `/models`
- **“AI company news”** → `/companies`
- **“AI research papers,” “AI research news”** → `/research`
- **“AI policy news,” “AI regulation news”** → `/policy`
- **“AI funding news”** → `/funding`
- **commercial / enterprise intent** → `/pro` and `/intelligence-brief`

What is missing are the **entity long-tails**. Right now those resolve through internal search pages such as `/search?q=Nvidia`, but those query pages are not good SEO landing pages. Replace the most important query pages with permanent, indexable hubs that have their own metadata, intro copy, article lists, related entities, and schema. citeturn15view0turn38view2turn18search0

Backlink analysis is the least certain part of this audit because Search Console and commercial link indices were unavailable. I therefore would not pretend to give you a reliable current referring-domain count. The right approach is opportunity-led: publish assets that are naturally citeable. For AIFreshWire, the highest-probability link magnets are **methodology**, **benchmarked daily/weekly trackers**, **AI policy and release timelines**, **public confidence-history pages**, and **embeddable verified-signal widgets**. Outreach should start with publishers and newsletters already competing in or adjacent to your space, plus publications already present in your source graph. That gives you a relationship map that is relevant to your product, not generic SEO outreach. citeturn11view2turn11view0turn15view0

Local SEO is a low priority unless AIFreshWire has a real newsroom or business address it wants surfaced publicly. Do **not** create LocalBusiness markup without a real address/use case. The much more important opportunity is **organization and knowledge-graph clarity**: Organization schema, consistent logo, official social profiles, creator/editor bios, contact methods, editorial/disclosure pages, and a stable site name. Those are the inputs that better match a publication-like business model. citeturn23search1turn23search4turn38view4turn38view5turn39view0

## Prioritized Roadmap

The fix list below is deliberately biased toward **low-effort / high-impact** work first. It also assumes a small team where ownership needs to stay explicit.

| Fix | Severity | Owner | Est. hours | Expected impact |
|---|---|---:|---:|---|
| Add `noindex` to `/search` and query pages, or convert top recurring queries into real hubs | High | Dev + SEO | 4–8 | Prevents index bloat, duplicate titles, and low-value SERPs |
| Enforce canonical domain and 301 all old/non-www/Vercel variants to `www` | High | Dev | 3–6 | Consolidates link equity and avoids duplicate-domain ambiguity |
| Fix CLS from footer/fonts/TradingView container sizing and load order | High | Dev | 6–14 | Improves page experience and perceived quality |
| Change public defaults to official / higher-confidence feeds; move GitHub chatter to opt-in “Repo Radar” | High | Product + Content + Dev | 8–16 | Improves helpfulness, trust, and query-intent match |
| Tighten taxonomy/classification rules so section pages reflect their title exactly | High | Content + Dev | 8–20 | Strengthens topical authority of clusters |
| Add Organization, WebSite, Article, and Breadcrumb schema; validate in Rich Results Test | High | Dev + SEO | 6–10 | Improves understanding, site naming, article interpretation |
| Expand article templates with visible timestamp, editor/byline, evidence snippets, corroboration, and change-vs-previous context | High | Content + Dev | 16–30 | Makes article pages less thin and more rank-worthy |
| Build About / Editorial Standards / Methodology / Corrections pages | High | Content + SEO | 8–16 | Strengthens trust, publisher identity, and entity clarity |
| Create permanent indexable entity hubs for top companies, models, and themes | High | SEO + Content + Dev | 24–60 | Unlocks non-brand long-tail growth |
| Validate metadata centralization, OG image, Twitter card, and favicon on custom domain | Medium | Dev + SEO | 4–8 | Improves SERP appearance and social share quality |
| Add crawlable archives/pagination if feed uses infinite scroll or JS-only loading | Medium | Dev | 10–18 | Improves discoverability and crawl depth |
| Set up Search Console, GA4, and weekly log review/reporting | High | SEO + Dev | 2–6 | Creates measurement discipline and catches regressions |

The metadata recommendations below are the exact starting point I would use on the custom domain. Google’s title-link, snippet, site-name, and canonical guidance all support keeping these clear, unique, and stable. Next.js supports centralizing this through the metadata API. citeturn19search0turn19search1turn23search4turn18search0turn22search1turn22search7

```ts
// Homepage
export const metadata = {
  title: "AIFreshWire — Latest AI News, Model Releases, Research & Policy",
  description:
    "Track the latest AI news, model releases, research papers, company moves, tools, funding, and policy shifts ranked by Signal Score and Source Confidence.",
  alternates: {
    canonical: "https://www.aifreshwire.com/",
  },
  openGraph: {
    title: "AIFreshWire — Latest AI News Ranked by What Matters",
    description:
      "A source-bound AI briefing layer for model releases, research, company moves, tools, funding, and policy shifts.",
    url: "https://www.aifreshwire.com/",
    siteName: "AIFreshWire",
    type: "website",
    images: [
      {
        url: "https://www.aifreshwire.com/og/ai-fresh-wire-homepage.png",
        width: 1200,
        height: 630,
        alt: "AIFreshWire homepage showing latest AI news ranked by Signal Score and Source Confidence.",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "AIFreshWire — Latest AI News Ranked by What Matters",
    description:
      "Track what changed in AI today with source evidence, Signal Scores, and Source Confidence.",
    images: ["https://www.aifreshwire.com/og/ai-fresh-wire-homepage.png"],
  },
}
```

```ts
// /latest
export const metadata = {
  title: "Latest AI News Today — Verified Headlines, Model Releases & Policy | AIFreshWire",
  description:
    "Browse the live AIFreshWire feed of source-backed AI developments, ranked with Signal Score and Source Confidence across models, companies, research, tools, policy, and funding.",
  alternates: {
    canonical: "https://www.aifreshwire.com/latest",
  },
  openGraph: {
    title: "Latest AI News Today — Verified Fast | AIFreshWire",
    description:
      "A chronological wire of source-backed AI developments ranked so the most important changes stand out first.",
    url: "https://www.aifreshwire.com/latest",
    siteName: "AIFreshWire",
    type: "website",
    images: ["https://www.aifreshwire.com/og/default.png"],
  },
  twitter: {
    card: "summary_large_image",
    title: "Latest AI News Today — Verified Fast | AIFreshWire",
    description:
      "See the latest AI developments across models, companies, research, tools, policy, and funding.",
    images: ["https://www.aifreshwire.com/og/default.png"],
  },
}
```

```ts
// /briefing
export const metadata = {
  title: "Today's AI Brief — Top 5 AI Stories, Verified Fast | AIFreshWire",
  description:
    "Read today’s AI briefing in under 3 minutes: the five AI stories that changed, why they matter, what is verified, and what to watch next.",
  alternates: {
    canonical: "https://www.aifreshwire.com/briefing",
  },
  openGraph: {
    title: "Today's AI Brief — Top 5 AI Stories | AIFreshWire",
    description:
      "The five AI stories that changed today, ranked, verified, and summarized fast.",
    url: "https://www.aifreshwire.com/briefing",
    siteName: "AIFreshWire",
    type: "website",
    images: ["https://www.aifreshwire.com/og/default.png"],
  },
  twitter: {
    card: "summary_large_image",
    title: "Today's AI Brief — Top 5 AI Stories | AIFreshWire",
    description:
      "Read today's verified AI briefing in under 3 minutes.",
    images: ["https://www.aifreshwire.com/og/default.png"],
  },
}
```

```ts
// /pro
export const metadata = {
  title: "AIFreshWire Pro — Advanced AI Alerts, Watchlists & Verified Briefings",
  description:
    "Get advanced AI alerts, custom watchlists, and source-backed briefings for model releases, company moves, funding, and policy shifts with AIFreshWire Pro.",
  alternates: {
    canonical: "https://www.aifreshwire.com/pro",
  },
  openGraph: {
    title: "AIFreshWire Pro — Deeper AI Signal",
    description:
      "Advanced alerts, custom watchlists, and verified AI briefings for teams and operators who need to move faster.",
    url: "https://www.aifreshwire.com/pro",
    siteName: "AIFreshWire",
    type: "website",
    images: ["https://www.aifreshwire.com/og/default.png"],
  },
  twitter: {
    card: "summary_large_image",
    title: "AIFreshWire Pro — Deeper AI Signal",
    description:
      "Advanced alerts and source-backed briefings for critical model releases and policy shifts.",
    images: ["https://www.aifreshwire.com/og/default.png"],
  },
}
```

For structured data, I would implement **WebSite** and **Organization** on the homepage, **Article** on article pages, and **BreadcrumbList** on category/article pages. I would **not** prioritize FAQPage and I would **not** prioritize SearchAction for a visual sitelinks feature because Google ended that feature in 2024. citeturn23search4turn23search1turn19search3turn23search2turn24search14turn24search0

The 90-day implementation cadence should look like this:

```mermaid
gantt
    title AIFreshWire 90-Day SEO Roadmap
    dateFormat  YYYY-MM-DD

    section Foundation
    Canonical-domain redirect audit           :a1, 2026-06-15, 7d
    Search noindex/canonical rules           :a2, 2026-06-15, 7d
    CLS, font, footer, widget stabilization  :a3, 2026-06-15, 14d
    Metadata, OG, favicon validation         :a4, 2026-06-15, 10d
    Search Console and GA4 baseline setup    :a5, 2026-06-15, 7d

    section Content Quality
    Official-first defaults in public feeds  :b1, 2026-06-29, 14d
    Taxonomy and classifier tuning           :b2, 2026-06-29, 21d
    Article template expansion + schema      :b3, 2026-07-01, 21d
    About, methodology, editorial pages      :b4, 2026-07-06, 14d

    section Authority
    Entity hubs for companies/models/topics  :c1, 2026-07-20, 28d
    Archives and crawlable feed pages        :c2, 2026-07-27, 21d
    Linkable data assets and outreach        :c3, 2026-08-03, 28d
    Weekly GSC/log monitoring and iteration  :c4, 2026-06-15, 90d
```

## Validation and KPIs

The deployment checklist should be practical and ruthless. Google’s own docs recommend using Search Console for sitemaps and indexation status, and its metric definitions make impressions/clicks/position the core reporting layer; GA4 should be the behavior layer; and Search Console’s Core Web Vitals report should be the field-data layer. citeturn21search3turn21search19turn21search5turn21search2turn32search8

```bash
# Headers and index-control checks
curl -I https://www.aifreshwire.com/
curl -I https://www.aifreshwire.com/robots.txt
curl -I https://www.aifreshwire.com/sitemap.xml
curl -I "https://www.aifreshwire.com/search?q=Nvidia"
curl -I https://www.aifreshwire.com/pro
curl -I https://www.aifreshwire.com/article/nvidia-achieves-leading-agentic-coding-performance-on-first--gwz68

# Render/source spot checks
view-source:https://www.aifreshwire.com/
view-source:https://www.aifreshwire.com/latest
view-source:https://www.aifreshwire.com/briefing
view-source:https://www.aifreshwire.com/pro
view-source:https://www.aifreshwire.com/article/nvidia-achieves-leading-agentic-coding-performance-on-first--gwz68

# Asset checks
curl -I https://www.aifreshwire.com/favicon.ico
curl -I https://www.aifreshwire.com/favicon.svg
curl -I https://www.aifreshwire.com/apple-touch-icon.png
curl -I https://www.aifreshwire.com/og/ai-fresh-wire-homepage.png
curl -I https://www.aifreshwire.com/og/default.png
```

```text
Tools to use
- Google Search Console: URL Inspection, Pages/Indexing, Sitemaps, Core Web Vitals
- Google Rich Results Test: Organization, Article, Breadcrumb validation
- Lighthouse / PageSpeed Insights: rerun on the custom domain, desktop and mobile
- Facebook Sharing Debugger / LinkedIn Post Inspector: OG refresh
- Chrome DevTools Performance + Layout Shift Regions: CLS debugging
```

The KPI set should stay small and tied to the actual business model:

| KPI | Baseline | 90-day target | Why it matters |
|---|---|---|---|
| Non-brand impressions | Set in GSC week 1 | +50% | Early proof that topic pages are indexable and discoverable |
| Non-brand clicks | Set in GSC week 1 | +30% | Measures real search demand capture |
| Valid indexed pages / submitted pages | Set in GSC week 1 | >80% | Confirms clean indexation and sitemap health |
| Internal search pages indexed | Unknown | 0 | Prevents index bloat and low-value SERPs |
| Desktop CLS | 0.39 from provided screenshot | <0.10 | Highest-impact UX/performance fix |
| CWV at 75th percentile | Set in Search Console | LCP ≤ 2.5s, INP ≤ 200ms, CLS ≤ 0.1 | Aligns with Google’s CWV guidance |
| Organic newsletter signups | Set in GA4 week 1 | +25% | Connects SEO to owned audience growth |
| Top-entity hub pages published | 0 | 10–20 | Builds non-brand long-tail authority |

Google’s definitions for clicks, impressions, and average position are the right baseline for Search reporting, but average position should be read by **page cluster and query set**, not as a vanity sitewide number. Core Web Vitals thresholds remain **LCP ≤ 2.5s**, **INP ≤ 200ms**, and **CLS < 0.1**. citeturn21search5turn32search6turn32search8

### Open questions and limitations

- `robots.txt`, `sitemap.xml`, raw canonical tags, explicit `noindex`, JSON-LD, and security headers were **not directly verifiable** from the rendered crawl in this audit.
- Search Console, GA4, server logs, and a commercial backlink index were **not available**, so link analysis is opportunity-led rather than evidence-led.
- The performance screenshots were captured on the **previous Vercel hostname**, so rerun Lighthouse and PageSpeed on the custom domain before treating those numbers as final.
- Mobile PSI / CrUX screenshots were not provided, so mobile-first conclusions are cautious by design.

### Verification artifacts to collect immediately

```text
Please archive these in your launch QA folder:
- Screenshot of Search Console sitemap submission + “success” status
- Screenshot of URL Inspection for homepage, /latest, /briefing, /pro, and a sample article
- Screenshot of Rich Results Test for homepage and a sample article
- curl -I output for /, /robots.txt, /sitemap.xml, and /search?q=Nvidia
- Live link confirmation for favicon and OG image:
  https://www.aifreshwire.com/favicon.ico
  https://www.aifreshwire.com/og/ai-fresh-wire-homepage.png
- Fresh Lighthouse runs on desktop and mobile for the custom domain
```

The shortest version of the strategy is this: **make indexing cleaner, make the public feed more authoritative, make article pages more useful, make entity pages permanent, and make the trust layer explicit.** If you do those five things, AIFreshWire stops looking like a clever AI signal product that happens to be crawlable, and starts looking like a real search-worthy AI intelligence publication.