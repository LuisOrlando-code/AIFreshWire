import { requireAdminUser } from "@/lib/admin/auth";
import { supabaseAdmin } from "@/lib/supabase/client";
import Link from "next/link";
import { formatDistanceToNow } from "date-fns";
import { AdminSignOutButton } from "@/components/admin/AdminSignOutButton";

export const metadata = {
  title: "Blog Drafts | AIFreshWire Admin",
  robots: {
    index: false,
    follow: false,
  },
};

export default async function BlogDraftsPage() {
  await requireAdminUser();

  const { data: drafts, error } = await supabaseAdmin
    .from("blog_drafts")
    .select("*")
    .order("generated_at", { ascending: false });

  if (error) {
    console.error("Error fetching drafts:", error.message || error);
  }

  return (
    <div className="container mx-auto max-w-7xl px-4 py-10">
      <div className="mb-8 flex items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl font-bold text-foreground">AI Blog Drafts</h1>
          <p className="mt-2 text-sm text-foreground-secondary">
            Review and manage AI-generated editorial drafts.
          </p>
        </div>
        <div className="flex items-center gap-4">
          <button
            className="rounded-full bg-signal-cyan px-4 py-2 text-sm font-semibold text-black transition hover:bg-signal-cyan/90 disabled:opacity-50"
            disabled
            title="To generate a draft, select sources from the Feed QA or Clusters page."
          >
            Generate New Draft
          </button>
          <AdminSignOutButton />
        </div>
      </div>

      {!drafts || drafts.length === 0 ? (
        <div className="rounded-xl border border-border-subtle bg-surface p-8 text-center text-sm text-foreground-muted">
          No drafts have been generated yet.
        </div>
      ) : (
        <div className="grid gap-4">
          {drafts.map((draft) => (
            <div key={draft.id} className="flex flex-col gap-4 rounded-xl border border-border-subtle bg-surface p-5 sm:flex-row sm:items-center sm:justify-between hover:bg-surface-elevated/50 transition">
              <div className="min-w-0 flex-1 space-y-1">
                <div className="flex items-center gap-3">
                  <h3 className="truncate font-medium text-foreground">{draft.title}</h3>
                  <span className={`shrink-0 rounded-full border px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider ${
                    draft.status === "published" ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-400" :
                    draft.status === "approved" ? "border-signal-cyan/30 bg-signal-cyan/10 text-signal-cyan" :
                    draft.status === "rejected" ? "border-red-500/30 bg-red-500/10 text-red-400" :
                    "border-border-subtle bg-surface-elevated text-foreground"
                  }`}>
                    {draft.status}
                  </span>
                </div>
                <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-foreground-secondary">
                  <span>{draft.ai_model_name}</span>
                  <span>&bull;</span>
                  <span>{draft.source_urls?.length || 0} sources</span>
                  <span>&bull;</span>
                  <span>{draft.generated_at ? formatDistanceToNow(new Date(draft.generated_at), { addSuffix: true }) : "Unknown"}</span>
                </div>
              </div>
              <div className="flex shrink-0 items-center gap-2">
                <Link
                  href={`/admin/blog-drafts/${draft.id}`}
                  className="rounded-md border border-border-subtle bg-surface-elevated px-3 py-1.5 text-sm font-medium text-foreground transition hover:bg-surface-elevated/80"
                >
                  Review / Edit
                </Link>
                {draft.status !== "published" && (
                  <button
                    disabled={!!draft.human_review_required}
                    className="rounded-md bg-signal-cyan px-3 py-1.5 text-sm font-medium text-black transition hover:bg-signal-cyan/90 disabled:opacity-50 disabled:cursor-not-allowed"
                    title={draft.human_review_required ? "Must review and approve before publishing" : "Publish now"}
                  >
                    Publish
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
