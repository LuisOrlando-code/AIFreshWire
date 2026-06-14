"use client";

import { useState, useTransition, useCallback } from "react";
import Link from "next/link";
import { formatDistanceToNow } from "date-fns";
import {
  Sparkles,
  X,
  ExternalLink,
  CheckCircle2,
  Circle,
  ChevronDown,
  ChevronUp,
  Zap,
  Clock,
  BookOpen,
  AlertCircle,
  Loader2,
  Trash2,
} from "lucide-react";

// ─── Types ────────────────────────────────────────────────────────────────────

type ArticleOption = {
  id: string;
  title: string;
  dek: string;
  source_name: string;
  source_url: string;
  category: string;
  published_at: string;
  signal_score: number;
  ai_relevance_score: number;
  company: string | null;
  model_name: string | null;
};

type BlogDraftRow = {
  id: string;
  title: string;
  status: string;
  ai_model_name: string | null;
  source_urls: string[] | null;
  generated_at: string | null;
  human_review_required: boolean | null;
};

type GenerateState =
  | { phase: "idle" }
  | { phase: "loading" }
  | { phase: "success"; draftTitle: string }
  | { phase: "error"; message: string };

// ─── Sub-components ───────────────────────────────────────────────────────────

function StatusBadge({ status }: { status: string }) {
  const map: Record<string, string> = {
    published:
      "border-emerald-500/30 bg-emerald-500/10 text-emerald-400",
    approved:
      "border-cyan-500/30 bg-cyan-500/10 text-cyan-400",
    rejected:
      "border-red-500/30 bg-red-500/10 text-red-400",
    draft:
      "border-zinc-700 bg-zinc-800 text-zinc-300",
  };
  return (
    <span
      className={`shrink-0 rounded-full border px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider ${
        map[status] ?? "border-zinc-700 bg-zinc-800 text-zinc-400"
      }`}
    >
      {status}
    </span>
  );
}

function ArticleCard({
  article,
  selected,
  onToggle,
}: {
  article: ArticleOption;
  selected: boolean;
  onToggle: (id: string) => void;
}) {
  return (
    <button
      type="button"
      onClick={() => onToggle(article.id)}
      className={`w-full text-left rounded-xl border p-4 transition-all duration-150 focus:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400 ${
        selected
          ? "border-cyan-500/60 bg-cyan-500/5 ring-1 ring-cyan-500/30"
          : "border-zinc-800 bg-zinc-900/60 hover:border-zinc-700 hover:bg-zinc-900"
      }`}
    >
      <div className="flex items-start gap-3">
        <span className="mt-0.5 shrink-0">
          {selected ? (
            <CheckCircle2 className="h-4 w-4 text-cyan-400" />
          ) : (
            <Circle className="h-4 w-4 text-zinc-600" />
          )}
        </span>
        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-medium text-zinc-100 leading-snug">
            {article.title}
          </p>
          <p className="mt-0.5 line-clamp-2 text-xs text-zinc-500 leading-relaxed">
            {article.dek}
          </p>
          <div className="mt-2 flex flex-wrap items-center gap-2">
            <span className="rounded bg-zinc-800 px-2 py-0.5 text-[10px] font-medium uppercase tracking-wider text-zinc-400">
              {article.source_name}
            </span>
            <span className="rounded bg-cyan-950/60 border border-cyan-900/40 px-2 py-0.5 text-[10px] font-medium uppercase tracking-wider text-cyan-400">
              {article.category}
            </span>
            {article.ai_relevance_score >= 70 && (
              <span className="flex items-center gap-1 rounded bg-amber-950/40 border border-amber-900/30 px-2 py-0.5 text-[10px] font-medium text-amber-400">
                <Zap className="h-2.5 w-2.5" />
                Hot Signal
              </span>
            )}
            <span className="ml-auto text-[10px] text-zinc-600">
              <Clock className="inline h-2.5 w-2.5 mr-0.5" />
              {formatDistanceToNow(new Date(article.published_at), {
                addSuffix: true,
              })}
            </span>
          </div>
        </div>
      </div>
    </button>
  );
}

// ─── Modal ─────────────────────────────────────────────────────────────────────

function GenerateModal({
  articles,
  onClose,
  onSuccess,
}: {
  articles: ArticleOption[];
  onClose: () => void;
  onSuccess: (draft: BlogDraftRow | null) => void;
}) {
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [keyword, setKeyword] = useState("");
  const [isGeneratingKeyword, setIsGeneratingKeyword] = useState(false);
  const [state, setState] = useState<GenerateState>({ phase: "idle" });
  const [isPending, startTransition] = useTransition();
  const [showAll, setShowAll] = useState(false);

  const visible = showAll ? articles : articles.slice(0, 10);

  const toggleArticle = useCallback((id: string) => {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }, []);

  const handleAutoGenerateKeyword = async () => {
    if (selectedIds.size === 0) {
      alert("Please select at least one article first.");
      return;
    }
    
    setIsGeneratingKeyword(true);
    try {
      const selectedArticles = articles.filter((a) => selectedIds.has(a.id));
      const res = await fetch("/api/admin/generate-keyword", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ articles: selectedArticles }),
      });
      const data = await res.json();
      if (data.success && data.keyword) {
        setKeyword(data.keyword);
      } else {
        alert(data.error || "Failed to generate keyword");
      }
    } catch (err) {
      console.error(err);
      alert("Network error while generating keyword.");
    } finally {
      setIsGeneratingKeyword(false);
    }
  };

  const handleGenerate = () => {
    if (!keyword.trim() || selectedIds.size === 0) return;

    const selectedArticles = articles.filter((a) => selectedIds.has(a.id));
    const sources = selectedArticles.map((a) => ({
      title: a.title,
      url: a.source_url,
      source: a.source_name,
      dek: a.dek,
    }));

    const entities = Array.from(
      new Set(
        selectedArticles.flatMap((a) =>
          [a.company, a.model_name].filter(Boolean)
        )
      )
    ) as string[];

    setState({ phase: "loading" });

    startTransition(async () => {
      try {
        const res = await fetch("/api/admin/generate-blog-draft", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            primaryKeyword: keyword.trim(),
            secondaryKeywords: entities.slice(0, 4),
            sources,
            internalLinks: [],
            entities,
          }),
        });

        const data = await res.json();

        if (!res.ok || !data.success) {
          setState({
            phase: "error",
            message: data.error || "Generation failed. Try again.",
          });
          return;
        }

        setState({ phase: "success", draftTitle: data.draft?.title || "New Draft" });
        setTimeout(() => {
          onSuccess(data.draft);
        }, 1500);
      } catch {
        setState({
          phase: "error",
          message: "Network error. Check your connection and try again.",
        });
      }
    });
  };

  const isLoading = state.phase === "loading" || isPending;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Generate Blog Draft"
    >
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-black/70 backdrop-blur-sm"
        onClick={!isLoading ? onClose : undefined}
      />

      {/* Panel */}
      <div className="relative z-10 flex h-full max-h-[90vh] w-full max-w-2xl flex-col rounded-2xl border border-zinc-800 bg-zinc-950 shadow-2xl shadow-black/60">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-zinc-800 px-6 py-4">
          <div className="flex items-center gap-2">
            <Sparkles className="h-5 w-5 text-cyan-400" />
            <h2 className="text-base font-semibold text-zinc-100">
              Generate Blog Draft
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            disabled={isLoading}
            className="rounded-md p-1.5 text-zinc-500 transition hover:bg-zinc-800 hover:text-zinc-200 disabled:opacity-40"
            aria-label="Close"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto px-6 py-5 space-y-5">
          {/* Keyword */}
          <div>
            <div className="mb-1.5 flex items-center justify-between">
              <label
                htmlFor="keyword-input"
                className="block text-xs font-semibold uppercase tracking-wider text-zinc-400"
              >
                Primary Keyword / Topic
              </label>
              <button
                type="button"
                onClick={handleAutoGenerateKeyword}
                disabled={isGeneratingKeyword || selectedIds.size === 0}
                className="flex items-center gap-1.5 rounded bg-cyan-500/10 px-2 py-1 text-[10px] font-bold uppercase tracking-wider text-cyan-400 transition hover:bg-cyan-500/20 disabled:opacity-50"
              >
                {isGeneratingKeyword ? (
                  <Loader2 className="h-3 w-3 animate-spin" />
                ) : (
                  <Sparkles className="h-3 w-3" />
                )}
                Auto-Generate with Gemma
              </button>
            </div>
            <input
              id="keyword-input"
              type="text"
              value={keyword}
              onChange={(e) => setKeyword(e.target.value)}
              placeholder="e.g. OpenAI GPT-5 release, AI agents in 2025…"
              disabled={isLoading}
              className="w-full rounded-lg border border-zinc-700 bg-zinc-900 px-4 py-2.5 text-sm text-zinc-100 placeholder:text-zinc-600 focus:border-cyan-500 focus:outline-none focus:ring-1 focus:ring-cyan-500/50 disabled:opacity-50"
            />
          </div>

          {/* Article picker */}
          <div>
            <div className="mb-2 flex items-center justify-between">
              <label className="text-xs font-semibold uppercase tracking-wider text-zinc-400">
                Select Source Articles
                {selectedIds.size > 0 && (
                  <span className="ml-2 rounded-full bg-cyan-500/20 px-2 py-0.5 text-[10px] text-cyan-400">
                    {selectedIds.size} selected
                  </span>
                )}
              </label>
              {selectedIds.size > 0 && (
                <button
                  type="button"
                  onClick={() => setSelectedIds(new Set())}
                  className="text-xs text-zinc-500 hover:text-zinc-300 transition"
                >
                  Clear all
                </button>
              )}
            </div>
            <div className="space-y-2">
              {visible.map((article) => (
                <ArticleCard
                  key={article.id}
                  article={article}
                  selected={selectedIds.has(article.id)}
                  onToggle={toggleArticle}
                />
              ))}
            </div>
            {articles.length > 10 && (
              <button
                type="button"
                onClick={() => setShowAll((v) => !v)}
                className="mt-3 flex w-full items-center justify-center gap-1.5 rounded-lg border border-dashed border-zinc-700 py-2 text-xs text-zinc-500 transition hover:border-zinc-600 hover:text-zinc-300"
              >
                {showAll ? (
                  <>
                    <ChevronUp className="h-3.5 w-3.5" /> Show fewer
                  </>
                ) : (
                  <>
                    <ChevronDown className="h-3.5 w-3.5" /> Show{" "}
                    {articles.length - 10} more articles
                  </>
                )}
              </button>
            )}
          </div>

          {/* Status */}
          {state.phase === "error" && (
            <div className="flex items-start gap-2 rounded-lg border border-red-900/50 bg-red-950/30 px-4 py-3 text-sm text-red-400">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
              <span>{state.message}</span>
            </div>
          )}
          {state.phase === "success" && (
            <div className="flex items-center gap-2 rounded-lg border border-emerald-900/50 bg-emerald-950/30 px-4 py-3 text-sm text-emerald-400">
              <CheckCircle2 className="h-4 w-4 shrink-0" />
              <span>Draft generated: &ldquo;{state.draftTitle}&rdquo;</span>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="border-t border-zinc-800 px-6 py-4 flex items-center justify-between gap-4">
          <p className="text-xs text-zinc-600 leading-relaxed max-w-xs">
            The AI will read your selected articles and write a structured,
            source-cited editorial draft for your review.
          </p>
          <button
            type="button"
            id="generate-draft-btn"
            onClick={handleGenerate}
            disabled={
              isLoading ||
              selectedIds.size === 0 ||
              !keyword.trim() ||
              state.phase === "success"
            }
            className="shrink-0 flex items-center gap-2 rounded-full bg-cyan-400 px-5 py-2.5 text-sm font-semibold text-black transition hover:bg-cyan-300 focus:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400 disabled:cursor-not-allowed disabled:opacity-40"
          >
            {isLoading ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Generating…
              </>
            ) : (
              <>
                <Sparkles className="h-4 w-4" />
                Generate Draft
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}

// ─── Main export ──────────────────────────────────────────────────────────────

import { deleteBlogDraft, publishBlogDraft } from "@/app/admin/actions";

export function BlogDraftsClient({
  initialDrafts,
  articles,
}: {
  initialDrafts: BlogDraftRow[];
  articles: ArticleOption[];
}) {
  const [drafts, setDrafts] = useState(initialDrafts);
  const [showModal, setShowModal] = useState(false);
  const [isDeleting, setIsDeleting] = useState<string | null>(null);
  const [isPublishing, setIsPublishing] = useState<string | null>(null);

  const handleDelete = async (id: string) => {
    if (!confirm("Are you sure you want to delete this draft?")) return;
    setIsDeleting(id);
    const result = await deleteBlogDraft(id);
    setIsDeleting(null);
    if (result.success) {
      setDrafts((prev) => prev.filter((d) => d.id !== id));
    } else {
      alert(result.error || "Failed to delete draft");
    }
  };

  const handlePublish = async (id: string) => {
    if (!confirm("Publish this draft to the public Analysis section now?")) return;
    setIsPublishing(id);
    const result = await publishBlogDraft(id);
    setIsPublishing(null);
    if (result.success) {
      setDrafts((prev) =>
        prev.map((draft) =>
          draft.id === id
            ? { ...draft, status: "published", human_review_required: false }
            : draft
        )
      );
    } else {
      alert(result.error || "Failed to publish draft");
    }
  };

  const handleSuccess = useCallback(
    (draft: BlogDraftRow | null) => {
      if (draft && draft.id) {
        setDrafts((prev) => [draft, ...prev]);
      } else {
        // Fallback optimistic update if something went wrong but we got a success signal
        setDrafts((prev) => [
          {
            id: `optimistic-${Date.now()}`,
            title: draft?.title || "New Draft",
            status: "draft",
            ai_model_name:
              process.env.NEXT_PUBLIC_OPENROUTER_BLOG_MODEL_DISPLAY ||
              "google/gemma-4-26b-a4b-it:free",
            source_urls: [],
            generated_at: new Date().toISOString(),
            human_review_required: true,
          },
          ...prev,
        ]);
      }
      setShowModal(false);
    },
    []
  );

  return (
    <>
      {/* Modal */}
      {showModal && (
        <GenerateModal
          articles={articles}
          onClose={() => setShowModal(false)}
          onSuccess={handleSuccess}
        />
      )}

      {/* Page header actions */}
      <button
        type="button"
        id="open-generate-modal-btn"
        onClick={() => setShowModal(true)}
        className="flex items-center gap-2 rounded-full bg-cyan-400 px-4 py-2 text-sm font-semibold text-black transition hover:bg-cyan-300 focus:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400"
      >
        <Sparkles className="h-4 w-4" />
        Generate New Draft
      </button>

      {/* Draft list */}
      {drafts.length === 0 ? (
        <div className="rounded-xl border border-dashed border-zinc-800 bg-zinc-900/40 p-12 text-center">
          <BookOpen className="mx-auto h-8 w-8 text-zinc-700 mb-3" />
          <p className="text-sm font-medium text-zinc-500">
            No drafts yet
          </p>
          <p className="mt-1 text-xs text-zinc-700">
            Click &ldquo;Generate New Draft&rdquo; to create your first
            AI-assisted article.
          </p>
        </div>
      ) : (
        <div className="grid gap-3">
          {drafts.map((draft) => (
            <div
              key={draft.id}
              className="flex flex-col gap-4 rounded-xl border border-zinc-800 bg-zinc-900/60 p-5 transition hover:bg-zinc-900 sm:flex-row sm:items-center sm:justify-between"
            >
              <div className="min-w-0 flex-1 space-y-1.5">
                <div className="flex flex-wrap items-center gap-2.5">
                  <h3 className="truncate text-sm font-semibold text-zinc-100">
                    {draft.title}
                  </h3>
                  <StatusBadge status={draft.status} />
                  {draft.human_review_required && (
                    <span className="rounded border border-amber-900/50 bg-amber-950/30 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-amber-400">
                      Needs Review
                    </span>
                  )}
                </div>
                <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-zinc-600">
                  {draft.ai_model_name && (
                    <span className="font-mono">{draft.ai_model_name}</span>
                  )}
                  <span>•</span>
                  <span>{draft.source_urls?.length ?? 0} sources</span>
                  <span>•</span>
                  <span>
                    {draft.generated_at
                      ? formatDistanceToNow(new Date(draft.generated_at), {
                          addSuffix: true,
                        })
                      : "Unknown"}
                  </span>
                </div>
              </div>
              <div className="flex shrink-0 items-center gap-2">
                <Link
                  href={`/admin/blog-drafts/${draft.id}`}
                  className="flex items-center gap-1.5 rounded-lg border border-zinc-700 bg-zinc-800 px-3 py-1.5 text-xs font-medium text-zinc-300 transition hover:bg-zinc-700 hover:text-zinc-100"
                >
                  <ExternalLink className="h-3.5 w-3.5" />
                  Review / Edit
                </Link>
                {draft.status !== "published" && (
                  <button
                    type="button"
                    onClick={() => handlePublish(draft.id)}
                    disabled={!!draft.human_review_required}
                    className="rounded-lg bg-cyan-400 px-3 py-1.5 text-xs font-semibold text-black transition hover:bg-cyan-300 disabled:cursor-not-allowed disabled:opacity-40"
                    title={
                      draft.human_review_required
                        ? "Must review and approve before publishing"
                        : "Publish now"
                    }
                  >
                    {isPublishing === draft.id ? (
                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    ) : (
                      "Publish"
                    )}
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => handleDelete(draft.id)}
                  disabled={isDeleting === draft.id}
                  className="rounded-lg border border-red-900/50 bg-red-950/30 p-1.5 text-red-400 transition hover:bg-red-900/50 hover:text-red-300 disabled:opacity-50"
                  title="Delete Draft"
                >
                  {isDeleting === draft.id ? <Loader2 className="h-4 w-4 animate-spin" /> : <Trash2 className="h-4 w-4" />}
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </>
  );
}
