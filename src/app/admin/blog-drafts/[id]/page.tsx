import { requireAdminUser } from "@/lib/admin/auth";
import { supabaseAdmin } from "@/lib/supabase/client";
import { notFound } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, ExternalLink } from "lucide-react";
import { DraftEditor } from "@/components/admin/DraftEditor";

export const dynamic = "force-dynamic";

interface DraftReviewPageProps {
  params: Promise<{
    id: string;
  }>;
}

type BlogDraftEditorRow = {
  id: string;
  title: string | null;
  excerpt: string | null;
  meta_title: string | null;
  meta_description: string | null;
  slug: string | null;
  body_markdown: string | null;
  source_urls?: string[] | null;
  status: string | null;
  image_url: string | null;
  human_review_required: boolean | null;
  admin_metadata: Record<string, unknown> | null;
};

export default async function DraftReviewPage({ params }: DraftReviewPageProps) {
  await requireAdminUser();

  const { id } = await params;

  // Fetch the draft
  const { data: draft, error } = await supabaseAdmin
    .from("blog_drafts")
    .select("*")
    .eq("id", id)
    .single();

  if (error || !draft) {
    console.error("Error fetching draft:", error?.message || error, "ID:", id);
    notFound();
  }

  // Determine status color
  const statusColors = {
    draft: "bg-blue-500/10 text-blue-400 border-blue-500/20",
    review: "bg-amber-500/10 text-amber-400 border-amber-500/20",
    approved: "bg-emerald-500/10 text-emerald-400 border-emerald-500/20",
    rejected: "bg-red-500/10 text-red-400 border-red-500/20",
    published: "bg-purple-500/10 text-purple-400 border-purple-500/20",
  } as Record<string, string>;

  const draftForEditor = draft as unknown as BlogDraftEditorRow;
  const badgeColor = statusColors[draftForEditor.status || "draft"] || statusColors.draft;

  return (
    <div className="container mx-auto max-w-4xl px-4 py-10">
      {/* Back link */}
      <Link
        href="/admin/blog-drafts"
        className="inline-flex items-center gap-2 text-sm font-medium text-zinc-400 transition-colors hover:text-white mb-8"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to Drafts
      </Link>

      {/* Header */}
      <div className="mb-8 rounded-xl border border-zinc-800 bg-zinc-900/50 p-6">
        <div className="mb-4 flex flex-wrap items-center gap-3">
          <span
            className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold capitalize ${badgeColor}`}
          >
            {draftForEditor.status || "draft"}
          </span>
          {draftForEditor.human_review_required && (
            <span className="inline-flex items-center gap-1 rounded-full border border-amber-500/30 bg-amber-500/10 px-2.5 py-0.5 text-xs font-medium text-amber-300">
              Needs Review
            </span>
          )}
          <span className="text-xs text-zinc-500">
            Model: {draft.ai_model_name || "Unknown"}
          </span>
        </div>

        <h1 className="mb-2 font-display text-3xl font-bold text-white">
          {draftForEditor.title || "Untitled Draft"}
        </h1>
        {draftForEditor.excerpt && (
          <p className="text-lg text-zinc-300 leading-relaxed">
            {draftForEditor.excerpt}
          </p>
        )}
      </div>

      {/* Metadata / Sources */}
        <div className="mb-8 rounded-xl border border-zinc-800 bg-zinc-900/50 p-6">
          <h3 className="mb-4 text-sm font-semibold text-zinc-400 uppercase tracking-wider">
            Source Evidence
          </h3>
          {draftForEditor.source_urls && draftForEditor.source_urls.length > 0 ? (
            <ul className="space-y-3">
              {draftForEditor.source_urls.map((url: string, i: number) => (
                <li key={i}>
                  <a
                    href={url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group flex items-center gap-2 text-sm text-blue-400 hover:text-blue-300"
                  >
                    <ExternalLink className="h-4 w-4 shrink-0 opacity-70 group-hover:opacity-100" />
                    <span className="truncate">{url}</span>
                  </a>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-sm text-zinc-500">No sources cited.</p>
          )}
        </div>

      {/* Interactive Draft Editor */}
      <DraftEditor draft={draftForEditor} />
    </div>
  );
}
