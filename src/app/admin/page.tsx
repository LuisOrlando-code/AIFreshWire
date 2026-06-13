export const dynamic = "force-dynamic"

import Link from "next/link"
import { Metadata } from "next"
import { Database, Mail, ShieldCheck, Users, Megaphone, Rocket, Building2, Wrench, Newspaper, Search, SlidersHorizontal, ExternalLink } from "lucide-react"

import { AdminSignOutButton } from "@/components/admin/AdminSignOutButton"
import { FeatureButton } from "@/components/admin/FeatureButton"
import { CreateSponsorSignalForm } from "@/components/admin/CreateSponsorSignalForm"
import { NewsletterGenerator } from "@/components/admin/NewsletterGenerator"
import { ADMIN_NAME } from "@/lib/admin/config"
import { requireAdminUser } from "@/lib/admin/auth"
import { supabaseAdmin } from "@/lib/supabase/client"

export const metadata: Metadata = {
  title: "Admin Dashboard | AIFreshWire",
  robots: {
    index: false,
    follow: false,
  },
}

type Tab = "newsletter" | "sponsor" | "pro" | "b2b" | "tools" | "articles"

type NewsletterSubscriber = {
  id: string
  email: string
  source_page: string | null
  status: string | null
  created_at: string | null
  updated_at: string | null
}

type SponsorInquiry = {
  id: string
  name: string
  company: string
  email: string
  budget_range: string | null
  campaign_goal: string
  message: string | null
  status: string
  created_at: string | null
}

type ProWaitlist = {
  id: string
  email: string
  use_case: string | null
  created_at: string | null
}

type B2BInquiry = {
  id: string
  name: string
  company: string
  email: string
  team_size: string | null
  use_case: string
  budget_range: string | null
  status: string
  created_at: string | null
}

type ToolSubmission = {
  id: string
  tool_name: string
  company_name: string | null
  website: string
  category: string
  contact_name: string
  contact_email: string
  is_paid_submission_interest: boolean
  status: string
  created_at: string | null
}

type AdminArticleRow = {
  id: string
  slug: string
  title: string
  source_name: string
  source_url: string | null
  raw_provider: string
  source_type: string
  category: string
  verification_status: string | null
  is_featured: boolean | null
  signal_score: number | null
  confidence_score: number | null
  ai_relevance_score: number | null
  published_at: string | null
}

type ArticleSort = "newest" | "signal" | "confidence" | "featured"

function fmt(dt: string | null) {
  return dt ? new Date(dt).toLocaleString() : "-"
}

function StatusBadge({ status }: { status: string }) {
  const isPositive = ["active", "new", "pending"].includes(status.toLowerCase())
  return (
    <span className={`rounded-full px-2 py-1 text-xs font-bold uppercase tracking-[0.12em] ${isPositive ? "bg-signal-green/10 text-signal-green" : "bg-signal-amber/10 text-signal-amber"}`}>
      {status}
    </span>
  )
}

function cleanFilterTerm(value: string | undefined) {
  return (value || "").trim().replace(/[%,()]/g, "").slice(0, 80)
}

function normalizeFilter(value: string | undefined) {
  const cleaned = cleanFilterTerm(value)
  return cleaned && cleaned !== "all" ? cleaned : undefined
}

export default async function AdminDashboardPage({
  searchParams,
}: {
  searchParams: Promise<{
    view?: string
    q?: string
    category?: string
    sourceType?: string
    provider?: string
    status?: string
    sort?: string
    featured?: string
  }>
}) {
  const user = await requireAdminUser()
  const { view, q, category, sourceType, provider, status, sort, featured } = await searchParams
  const activeTab: Tab = (["newsletter", "sponsor", "pro", "b2b", "tools", "articles"].includes(view ?? "") ? view : "newsletter") as Tab
  const articleSearch = cleanFilterTerm(q)
  const articleCategory = normalizeFilter(category)
  const articleSourceType = normalizeFilter(sourceType)
  const articleProvider = normalizeFilter(provider)
  const articleStatus = normalizeFilter(status)
  const featuredOnly = featured === "true"
  const articleSort: ArticleSort = (["newest", "signal", "confidence", "featured"].includes(sort || "") ? sort : "newest") as ArticleSort

  const [
    { data: newsletterData, error: newsletterError },
    sponsorCount,
    proCount,
    b2bCount,
    toolCount,
    articleCount,
  ] = await Promise.all([
    supabaseAdmin
      .from("newsletter_subscribers")
      .select("id,email,source_page,status,created_at,updated_at")
      .order("created_at", { ascending: false }),
    getTableCount("sponsor_inquiries"),
    getTableCount("pro_waitlist"),
    getTableCount("b2b_inquiries"),
    getTableCount("tool_submissions"),
    getTableCount("ai_articles"),
  ])

  let subscribers = (newsletterData || []) as NewsletterSubscriber[]
  if (newsletterError && /source_page|updated_at|schema cache/i.test(newsletterError.message)) {
    const fallback = await supabaseAdmin
      .from("newsletter_subscribers")
      .select("id,email,status,created_at")
      .order("created_at", { ascending: false })
    subscribers = ((fallback.data || []) as Omit<NewsletterSubscriber, "source_page" | "updated_at">[]).map((s) => ({
      ...s,
      source_page: null,
      updated_at: null,
    }))
  }

  // Fetch active tab data
  let sponsorRows: SponsorInquiry[] = []
  let proRows: ProWaitlist[] = []
  let b2bRows: B2BInquiry[] = []
  let toolRows: ToolSubmission[] = []
  let articleRows: AdminArticleRow[] = []

  if (activeTab === "sponsor") {
    const { data } = await supabaseAdmin
      .from("sponsor_inquiries")
      .select("id,name,company,email,budget_range,campaign_goal,message,status,created_at")
      .order("created_at", { ascending: false })
    sponsorRows = (data || []) as SponsorInquiry[]
  } else if (activeTab === "pro") {
    const { data } = await supabaseAdmin
      .from("pro_waitlist")
      .select("id,email,use_case,created_at")
      .order("created_at", { ascending: false })
    proRows = (data || []) as ProWaitlist[]
  } else if (activeTab === "b2b") {
    const { data } = await supabaseAdmin
      .from("b2b_inquiries")
      .select("id,name,company,email,team_size,use_case,budget_range,status,created_at")
      .order("created_at", { ascending: false })
    b2bRows = (data || []) as B2BInquiry[]
  } else if (activeTab === "tools") {
    const { data } = await supabaseAdmin
      .from("tool_submissions")
      .select("id,tool_name,company_name,website,category,contact_name,contact_email,is_paid_submission_interest,status,created_at")
      .order("created_at", { ascending: false })
    toolRows = (data || []) as ToolSubmission[]
  } else if (activeTab === "articles") {
    let query = supabaseAdmin
      .from("ai_articles")
      .select("id,slug,title,source_name,source_url,raw_provider,source_type,category,verification_status,is_featured,signal_score,confidence_score,ai_relevance_score,published_at")

    if (articleSearch) {
      const search = `%${articleSearch}%`
      query = query.or([
        `title.ilike.${search}`,
        `source_name.ilike.${search}`,
        `company.ilike.${search}`,
        `model_name.ilike.${search}`,
        `primary_entity.ilike.${search}`,
        `source_entity.ilike.${search}`,
        `source_url.ilike.${search}`,
      ].join(","))
    }

    if (articleCategory) query = query.eq("category", articleCategory)
    if (articleSourceType) query = query.eq("source_type", articleSourceType)
    if (articleProvider) query = query.eq("raw_provider", articleProvider)
    if (articleStatus) query = query.eq("verification_status", articleStatus)
    if (featuredOnly) query = query.eq("is_featured", true)

    query = query.order("is_featured", { ascending: false, nullsFirst: false })

    if (articleSort === "signal") {
      query = query.order("signal_score", { ascending: false, nullsFirst: false })
    } else if (articleSort === "confidence") {
      query = query.order("confidence_score", { ascending: false, nullsFirst: false })
    } else {
      query = query.order("published_at", { ascending: false })
    }

    const { data } = await query
      .limit(100)
    articleRows = (data || []) as AdminArticleRow[]
  }

  const activeSubscribers = subscribers.filter((s) => s.status === "active").length
  const uniqueSourcePages = new Set(subscribers.map((s) => s.source_page).filter(Boolean)).size

  const tabs: { key: Tab; label: string; count: number; icon: React.ReactNode }[] = [
    { key: "newsletter", label: "Newsletter", count: subscribers.length, icon: <Mail className="h-4 w-4" /> },
    { key: "sponsor", label: "Sponsor Inquiries", count: sponsorCount, icon: <Megaphone className="h-4 w-4" /> },
    { key: "pro", label: "Pro Waitlist", count: proCount, icon: <Rocket className="h-4 w-4" /> },
    { key: "b2b", label: "B2B Inquiries", count: b2bCount, icon: <Building2 className="h-4 w-4" /> },
    { key: "tools", label: "Tool Submissions", count: toolCount, icon: <Wrench className="h-4 w-4" /> },
    { key: "articles", label: "Articles", count: articleCount, icon: <Newspaper className="h-4 w-4" /> },
  ]

  return (
    <main className="container mx-auto max-w-7xl px-4 py-10 md:px-8">
      {/* Header */}
      <div className="mb-8 flex flex-col gap-4 border-b border-border-subtle pb-6 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.22em] text-signal-cyan">Owner Admin</p>
          <h1 className="mt-3 text-4xl font-bold text-foreground">Lead Dashboard</h1>
          <p className="mt-3 max-w-2xl text-sm leading-6 text-foreground-secondary">
            Signed in as {ADMIN_NAME} through Supabase Auth. All lead capture is tracked in real-time.
          </p>
          <p className="mt-2 text-xs text-foreground-muted">Session email: {user.email}</p>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <Link
            href="/admin/feed-qa"
            className="inline-flex h-9 items-center gap-2 rounded-md border border-border-subtle px-3 text-sm font-medium text-foreground-secondary transition-colors hover:border-signal-cyan/40 hover:text-signal-cyan"
          >
            <Newspaper className="h-4 w-4" />
            Feed QA
          </Link>
          <Link
            href="/admin/source-health"
            className="inline-flex h-9 items-center gap-2 rounded-md border border-border-subtle px-3 text-sm font-medium text-foreground-secondary transition-colors hover:border-signal-cyan/40 hover:text-signal-cyan"
          >
            <Database className="h-4 w-4" />
            Source health
          </Link>
          <AdminSignOutButton />
        </div>
      </div>

      {/* Summary metrics */}
      <div className="mb-6 grid gap-4 md:grid-cols-3">
        <div className="glass-panel rounded-lg p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-[0.18em] text-foreground-muted">Newsletter signups</span>
            <Users className="h-4 w-4 text-signal-cyan" />
          </div>
          <p className="mt-4 text-3xl font-bold text-foreground">{subscribers.length}</p>
        </div>
        <div className="glass-panel rounded-lg p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-[0.18em] text-foreground-muted">Active subscribers</span>
            <ShieldCheck className="h-4 w-4 text-signal-green" />
          </div>
          <p className="mt-4 text-3xl font-bold text-foreground">{activeSubscribers}</p>
        </div>
        <div className="glass-panel rounded-lg p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-[0.18em] text-foreground-muted">Source pages</span>
            <Mail className="h-4 w-4 text-signal-amber" />
          </div>
          <p className="mt-4 text-3xl font-bold text-foreground">{uniqueSourcePages}</p>
        </div>
      </div>

      {/* Tab navigation */}
      <div className="mb-0 flex flex-wrap gap-2 border-b border-border-subtle pb-0">
        {tabs.map((tab) => {
          const isActive = activeTab === tab.key
          return (
            <Link
              key={tab.key}
              href={`/admin?view=${tab.key}`}
              className={`inline-flex items-center gap-2 rounded-t-md border-b-2 px-4 py-3 text-sm font-medium transition-colors ${
                isActive
                  ? "border-signal-cyan text-signal-cyan"
                  : "border-transparent text-foreground-secondary hover:text-foreground"
              }`}
            >
              {tab.icon}
              {tab.label}
              <span className={`rounded-full px-2 py-0.5 text-xs font-bold ${isActive ? "bg-signal-cyan/15 text-signal-cyan" : "bg-surface-elevated text-foreground-muted"}`}>
                {tab.count}
              </span>
            </Link>
          )
        })}
      </div>

      {/* Tab content */}
      <section className="overflow-hidden rounded-b-lg rounded-tr-lg border border-t-0 border-border-subtle bg-surface">
        {activeTab === "newsletter" && (
          <>
            <div className="border-b border-border-subtle bg-surface-elevated/50 px-5 py-4">
              <h2 className="text-lg font-bold text-foreground">Subscriber capture log</h2>
              <p className="text-sm text-foreground-secondary">Email, signup source, status, and capture timestamp.</p>
            </div>
            
            <div className="p-5 border-b border-border-subtle bg-surface">
               <NewsletterGenerator />
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="bg-background-secondary text-xs uppercase tracking-[0.16em] text-foreground-muted">
                  <tr>
                    <th className="px-5 py-4 font-bold">Email</th>
                    <th className="px-5 py-4 font-bold">Source page</th>
                    <th className="px-5 py-4 font-bold">Status</th>
                    <th className="px-5 py-4 font-bold">Created</th>
                    <th className="px-5 py-4 font-bold">Updated</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border-subtle">
                  {subscribers.map((s) => (
                    <tr key={s.id} className="transition-colors hover:bg-surface-elevated/40">
                      <td className="px-5 py-4 font-medium text-foreground">{s.email}</td>
                      <td className="px-5 py-4 text-foreground-secondary">{s.source_page || "unknown"}</td>
                      <td className="px-5 py-4"><StatusBadge status={s.status || "active"} /></td>
                      <td className="px-5 py-4 text-xs text-foreground-muted">{fmt(s.created_at)}</td>
                      <td className="px-5 py-4 text-xs text-foreground-muted">{fmt(s.updated_at)}</td>
                    </tr>
                  ))}
                  {subscribers.length === 0 && (
                    <tr><td colSpan={5} className="px-5 py-12 text-center text-foreground-muted">No newsletter signups yet.</td></tr>
                  )}
                </tbody>
              </table>
            </div>
          </>
        )}

        {activeTab === "sponsor" && (
          <>
            <div className="border-b border-border-subtle bg-surface-elevated/50 px-5 py-4">
              <h2 className="text-lg font-bold text-foreground">Sponsor inquiries</h2>
              <p className="text-sm text-foreground-secondary">Companies interested in sponsoring AIFreshWire.</p>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="bg-background-secondary text-xs uppercase tracking-[0.16em] text-foreground-muted">
                  <tr>
                    <th className="px-5 py-4 font-bold">Company</th>
                    <th className="px-5 py-4 font-bold">Name</th>
                    <th className="px-5 py-4 font-bold">Email</th>
                    <th className="px-5 py-4 font-bold">Goal</th>
                    <th className="px-5 py-4 font-bold">Budget</th>
                    <th className="px-5 py-4 font-bold">Status</th>
                    <th className="px-5 py-4 font-bold">Received</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border-subtle">
                  {sponsorRows.map((s) => (
                    <tr key={s.id} className="transition-colors hover:bg-surface-elevated/40">
                      <td className="px-5 py-4 font-medium text-foreground">{s.company}</td>
                      <td className="px-5 py-4 text-foreground-secondary">{s.name}</td>
                      <td className="px-5 py-4 text-foreground-secondary">{s.email}</td>
                      <td className="px-5 py-4 text-foreground-secondary">{s.campaign_goal}</td>
                      <td className="px-5 py-4 text-foreground-secondary">{s.budget_range || "-"}</td>
                      <td className="px-5 py-4"><StatusBadge status={s.status} /></td>
                      <td className="px-5 py-4 text-xs text-foreground-muted">{fmt(s.created_at)}</td>
                    </tr>
                  ))}
                  {sponsorRows.length === 0 && (
                    <tr><td colSpan={7} className="px-5 py-12 text-center text-foreground-muted">No sponsor inquiries yet.</td></tr>
                  )}
                </tbody>
              </table>
            </div>
          </>
        )}

        {activeTab === "pro" && (
          <>
            <div className="border-b border-border-subtle bg-surface-elevated/50 px-5 py-4">
              <h2 className="text-lg font-bold text-foreground">Pro waitlist</h2>
              <p className="text-sm text-foreground-secondary">Users who signed up for early access to AIFreshWire Pro.</p>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="bg-background-secondary text-xs uppercase tracking-[0.16em] text-foreground-muted">
                  <tr>
                    <th className="px-5 py-4 font-bold">Email</th>
                    <th className="px-5 py-4 font-bold">Use case</th>
                    <th className="px-5 py-4 font-bold">Joined</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border-subtle">
                  {proRows.map((s) => (
                    <tr key={s.id} className="transition-colors hover:bg-surface-elevated/40">
                      <td className="px-5 py-4 font-medium text-foreground">{s.email}</td>
                      <td className="px-5 py-4 text-foreground-secondary">{s.use_case || "-"}</td>
                      <td className="px-5 py-4 text-xs text-foreground-muted">{fmt(s.created_at)}</td>
                    </tr>
                  ))}
                  {proRows.length === 0 && (
                    <tr><td colSpan={3} className="px-5 py-12 text-center text-foreground-muted">No Pro waitlist entries yet.</td></tr>
                  )}
                </tbody>
              </table>
            </div>
          </>
        )}

        {activeTab === "b2b" && (
          <>
            <div className="border-b border-border-subtle bg-surface-elevated/50 px-5 py-4">
              <h2 className="text-lg font-bold text-foreground">B2B inquiries</h2>
              <p className="text-sm text-foreground-secondary">Teams and enterprises interested in AIFreshWire Intelligence.</p>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="bg-background-secondary text-xs uppercase tracking-[0.16em] text-foreground-muted">
                  <tr>
                    <th className="px-5 py-4 font-bold">Company</th>
                    <th className="px-5 py-4 font-bold">Name</th>
                    <th className="px-5 py-4 font-bold">Email</th>
                    <th className="px-5 py-4 font-bold">Use case</th>
                    <th className="px-5 py-4 font-bold">Team size</th>
                    <th className="px-5 py-4 font-bold">Budget</th>
                    <th className="px-5 py-4 font-bold">Status</th>
                    <th className="px-5 py-4 font-bold">Received</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border-subtle">
                  {b2bRows.map((s) => (
                    <tr key={s.id} className="transition-colors hover:bg-surface-elevated/40">
                      <td className="px-5 py-4 font-medium text-foreground">{s.company}</td>
                      <td className="px-5 py-4 text-foreground-secondary">{s.name}</td>
                      <td className="px-5 py-4 text-foreground-secondary">{s.email}</td>
                      <td className="px-5 py-4 text-foreground-secondary">{s.use_case}</td>
                      <td className="px-5 py-4 text-foreground-secondary">{s.team_size || "-"}</td>
                      <td className="px-5 py-4 text-foreground-secondary">{s.budget_range || "-"}</td>
                      <td className="px-5 py-4"><StatusBadge status={s.status} /></td>
                      <td className="px-5 py-4 text-xs text-foreground-muted">{fmt(s.created_at)}</td>
                    </tr>
                  ))}
                  {b2bRows.length === 0 && (
                    <tr><td colSpan={8} className="px-5 py-12 text-center text-foreground-muted">No B2B inquiries yet.</td></tr>
                  )}
                </tbody>
              </table>
            </div>
          </>
        )}

        {activeTab === "tools" && (
          <>
            <div className="border-b border-border-subtle bg-surface-elevated/50 px-5 py-4">
              <h2 className="text-lg font-bold text-foreground">Tool submissions</h2>
              <p className="text-sm text-foreground-secondary">AI tools submitted for listing on AIFreshWire.</p>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="bg-background-secondary text-xs uppercase tracking-[0.16em] text-foreground-muted">
                  <tr>
                    <th className="px-5 py-4 font-bold">Tool</th>
                    <th className="px-5 py-4 font-bold">Category</th>
                    <th className="px-5 py-4 font-bold">Contact</th>
                    <th className="px-5 py-4 font-bold">Email</th>
                    <th className="px-5 py-4 font-bold">Paid interest</th>
                    <th className="px-5 py-4 font-bold">Status</th>
                    <th className="px-5 py-4 font-bold">Submitted</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border-subtle">
                  {toolRows.map((s) => (
                    <tr key={s.id} className="transition-colors hover:bg-surface-elevated/40">
                      <td className="px-5 py-4 font-medium text-foreground">
                        <a href={s.website} target="_blank" rel="noopener noreferrer" className="hover:text-signal-cyan hover:underline">
                          {s.tool_name}
                        </a>
                      </td>
                      <td className="px-5 py-4 text-foreground-secondary">{s.category}</td>
                      <td className="px-5 py-4 text-foreground-secondary">{s.contact_name}</td>
                      <td className="px-5 py-4 text-foreground-secondary">{s.contact_email}</td>
                      <td className="px-5 py-4">
                        <span className={`rounded-full px-2 py-1 text-xs font-bold ${s.is_paid_submission_interest ? "bg-signal-cyan/10 text-signal-cyan" : "bg-surface-elevated text-foreground-muted"}`}>
                          {s.is_paid_submission_interest ? "Yes" : "No"}
                        </span>
                      </td>
                      <td className="px-5 py-4"><StatusBadge status={s.status} /></td>
                      <td className="px-5 py-4 text-xs text-foreground-muted">{fmt(s.created_at)}</td>
                    </tr>
                  ))}
                  {toolRows.length === 0 && (
                    <tr><td colSpan={7} className="px-5 py-12 text-center text-foreground-muted">No tool submissions yet.</td></tr>
                  )}
                </tbody>
              </table>
            </div>
          </>
        )}

        {activeTab === "articles" && (
          <>
            <div className="border-b border-border-subtle bg-surface-elevated/50 px-5 py-4">
              <div className="flex flex-col gap-3 lg:flex-row lg:items-start lg:justify-between">
                <div>
                  <h2 className="text-lg font-bold text-foreground">Curator Mode</h2>
                  <p className="text-sm text-foreground-secondary">Search, sort, and feature a verified story on the homepage live panel.</p>
                </div>
                <Link
                  href="/admin?view=articles&q=Fable&sort=signal"
                  className="inline-flex h-9 items-center justify-center gap-2 rounded-md border border-signal-cyan/30 bg-signal-cyan/10 px-3 text-xs font-bold uppercase tracking-[0.14em] text-signal-cyan transition-colors hover:bg-signal-cyan/15"
                >
                  <Search className="h-3.5 w-3.5" />
                  Find Fable
                </Link>
              </div>
            </div>

            <form action="/admin" className="border-b border-border-subtle bg-[linear-gradient(180deg,rgba(0,229,255,0.055),rgba(17,24,29,0.28)_42%,rgba(5,6,8,0.2))] p-5">
              <input type="hidden" name="view" value="articles" />
              <div className="mb-4 flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
                <div>
                  <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-signal-cyan">Editorial controls</p>
                  <p className="mt-1 text-sm text-foreground-secondary">Find the strongest source-backed story and pin it to the live homepage panel.</p>
                </div>
                <div className="rounded-md border border-border-subtle bg-surface/70 px-3 py-2 text-xs text-foreground-muted">
                  <span className="font-mono text-foreground">{articleRows.length}</span> matching articles
                </div>
              </div>

              <div className="grid gap-3 xl:grid-cols-[minmax(280px,1.35fr)_minmax(0,2fr)_auto]">
                <label className="group block">
                  <span className="mb-1.5 block text-[10px] font-bold uppercase tracking-[0.16em] text-foreground-muted group-focus-within:text-signal-cyan">
                    Search wire
                  </span>
                  <span className="flex h-12 items-center gap-2 rounded-lg border border-border-subtle bg-background/75 px-3 text-sm text-foreground-secondary shadow-inner shadow-black/20 transition-colors focus-within:border-signal-cyan/60">
                    <Search className="h-4 w-4 text-foreground-muted" />
                    <input
                      name="q"
                      defaultValue={articleSearch}
                      placeholder="Fable, Anthropic, source, model..."
                      className="h-full min-w-0 flex-1 bg-transparent text-foreground outline-none placeholder:text-foreground-muted"
                    />
                  </span>
                </label>

                <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
                  <SelectFilter name="category" label="Category" value={articleCategory} options={["models", "companies", "research", "tools", "policy", "funding", "safety", "latest"]} />
                  <SelectFilter name="sourceType" label="Source" value={articleSourceType} options={["official", "newsroom", "research", "developer", "community", "regulatory"]} />
                  <SelectFilter name="provider" label="Provider" value={articleProvider} options={["anthropic", "rss", "guardian", "github", "arxiv", "gdelt", "devto", "hackernews"]} />
                  <SelectFilter name="status" label="Claim" value={articleStatus} options={["verified", "corroborated", "developing", "single-source", "community-signal", "low-confidence"]} />
                  <SelectFilter name="sort" label="Sort by" value={articleSort} options={["newest", "signal", "confidence", "featured"]} />
                </div>

                <div className="flex flex-col gap-2 xl:min-w-[164px] xl:pt-[22px]">
                  <label className={`inline-flex h-10 items-center justify-between gap-3 rounded-lg border px-3 text-xs font-bold uppercase tracking-[0.12em] transition-colors ${
                    featuredOnly
                      ? "border-signal-amber/40 bg-signal-amber/10 text-signal-amber"
                      : "border-border-subtle bg-background/75 text-foreground-secondary hover:border-signal-amber/30"
                  }`}>
                    <span>Featured only</span>
                    <input
                      type="checkbox"
                      name="featured"
                      value="true"
                      defaultChecked={featuredOnly}
                      className="h-4 w-4 accent-signal-amber"
                    />
                  </label>
                  <button
                    type="submit"
                    className="inline-flex h-11 items-center justify-center gap-2 rounded-lg bg-signal-cyan px-4 text-xs font-bold uppercase tracking-[0.14em] text-background shadow-[0_0_24px_rgba(0,229,255,0.16)] transition-colors hover:bg-signal-cyan-soft"
                  >
                    <SlidersHorizontal className="h-4 w-4" />
                    Apply filters
                  </button>
                </div>
              </div>

              <div className="mt-4 flex flex-wrap items-center gap-2 text-xs text-foreground-muted">
                <span className="rounded border border-border-subtle bg-background/60 px-2 py-1">Featured pins override chronology.</span>
                <span className="rounded border border-border-subtle bg-background/60 px-2 py-1">Official sources rank best for trust.</span>
                <Link href="/admin?view=articles" className="ml-auto font-bold text-signal-cyan hover:underline">
                  Clear filters
                </Link>
              </div>
            </form>
            
            <div className="p-5">
               <CreateSponsorSignalForm />
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="bg-background-secondary text-xs uppercase tracking-[0.16em] text-foreground-muted">
                  <tr>
                    <th className="px-5 py-4 font-bold">Featured</th>
                    <th className="px-5 py-4 font-bold">Title</th>
                    <th className="px-5 py-4 font-bold">Source</th>
                    <th className="px-5 py-4 font-bold">Category</th>
                    <th className="px-5 py-4 font-bold">Trust</th>
                    <th className="px-5 py-4 font-bold">Scores</th>
                    <th className="px-5 py-4 font-bold">Published</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border-subtle">
                  {articleRows.map((s) => (
                    <tr key={s.id} className="transition-colors hover:bg-surface-elevated/40">
                      <td className="px-5 py-4">
                        <FeatureButton id={s.id} isFeatured={s.is_featured === true} />
                      </td>
                      <td className="px-5 py-4">
                        <div className="max-w-xl">
                          <Link href={`/article/${s.slug}`} className="font-medium text-foreground hover:text-signal-cyan hover:underline">
                            {s.title}
                          </Link>
                          <div className="mt-1 flex flex-wrap items-center gap-2 text-xs text-foreground-muted">
                            <span>{s.raw_provider}</span>
                            {s.source_url && (
                              <a href={s.source_url} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 hover:text-signal-cyan">
                                Original <ExternalLink className="h-3 w-3" />
                              </a>
                            )}
                          </div>
                        </div>
                      </td>
                      <td className="px-5 py-4 text-foreground-secondary">
                        <div className="font-medium text-foreground-secondary">{s.source_name}</div>
                        <div className="mt-1 text-xs text-foreground-muted">{s.source_type}</div>
                      </td>
                      <td className="px-5 py-4 text-foreground-secondary">{s.category}</td>
                      <td className="px-5 py-4">
                        <StatusBadge status={s.verification_status || "unverified"} />
                      </td>
                      <td className="px-5 py-4 text-xs text-foreground-secondary">
                        <div>Signal {Math.round(s.signal_score || 0)}</div>
                        <div>Confidence {Math.round(s.confidence_score || 0)}%</div>
                        <div>AI {Math.round(s.ai_relevance_score || 0)}</div>
                      </td>
                      <td className="px-5 py-4 text-xs text-foreground-muted">{fmt(s.published_at)}</td>
                    </tr>
                  ))}
                  {articleRows.length === 0 && (
                    <tr><td colSpan={7} className="px-5 py-12 text-center text-foreground-muted">No articles found. Try clearing filters or searching a broader entity.</td></tr>
                  )}
                </tbody>
              </table>
            </div>
          </>
        )}
      </section>
    </main>
  )
}

function SelectFilter({
  name,
  label,
  value,
  options,
}: {
  name: string
  label: string
  value?: string
  options: string[]
}) {
  return (
    <label className="group block">
      <span className="mb-1.5 block text-[10px] font-bold uppercase tracking-[0.16em] text-foreground-muted group-focus-within:text-signal-cyan">
        {label}
      </span>
      <select
        name={name}
        defaultValue={value || "all"}
        className="h-12 w-full rounded-lg border border-border-subtle bg-background/75 px-3 text-sm font-medium capitalize text-foreground-secondary outline-none shadow-inner shadow-black/20 transition-colors hover:border-border-strong focus:border-signal-cyan/60"
        aria-label={label}
      >
        <option value="all">All {label}</option>
        {options.map((option) => (
          <option key={option} value={option}>
            {option.replace("-", " ")}
          </option>
        ))}
      </select>
    </label>
  )
}

async function getTableCount(table: "sponsor_inquiries" | "pro_waitlist" | "b2b_inquiries" | "tool_submissions" | "ai_articles") {
  const { count, error } = await supabaseAdmin.from(table).select("id", { count: "exact", head: true })
  if (error) return 0
  return count || 0
}
