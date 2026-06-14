"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { createSupabaseBrowserClient } from "@/lib/supabase/browser";
import { deleteBlogDraft } from "@/app/admin/actions";
import { CheckCircle2, Eye, FileText, Loader2, RefreshCw, Save, Search, Trash2, XCircle } from "lucide-react";
import ReactMarkdown from "react-markdown";

interface DraftEditorProps {
  draft: {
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
}

async function readApiJson<T>(response: Response): Promise<T> {
  const text = await response.text();
  if (!text.trim()) {
    throw new Error(response.ok ? "Server returned an empty response." : `Server returned ${response.status} ${response.statusText || "without details"}.`);
  }

  try {
    return JSON.parse(text) as T;
  } catch {
    throw new Error(response.ok ? "Server returned invalid JSON." : text.slice(0, 240));
  }
}

export function DraftEditor({ draft: initialDraft }: DraftEditorProps) {
  const router = useRouter();
  const supabase = createSupabaseBrowserClient();
  
  // State for editor mode vs preview mode
  const [activeTab, setActiveTab] = useState<"edit" | "preview">("edit");
  
  // Form state
  const [title, setTitle] = useState(initialDraft.title || "");
  const [excerpt, setExcerpt] = useState(initialDraft.excerpt || "");
  const [metaTitle, setMetaTitle] = useState(initialDraft.meta_title || "");
  const [metaDescription, setMetaDescription] = useState(initialDraft.meta_description || "");
  const [slug, setSlug] = useState(initialDraft.slug || "");
  const [bodyMarkdown, setBodyMarkdown] = useState(initialDraft.body_markdown || "");
  const [imageUrl, setImageUrl] = useState(initialDraft.image_url || "");
  const [adminMetadata, setAdminMetadata] = useState<Record<string, unknown>>(initialDraft.admin_metadata || {});
  
  // Saving state
  const [isPending, startTransition] = useTransition();
  const [saveStatus, setSaveStatus] = useState<"idle" | "saving" | "success" | "error" | "deleting" | "finding_sources" | "updating_draft">("idle");
  const [successMessage, setSuccessMessage] = useState("Draft saved successfully");
  const [errorMessage, setErrorMessage] = useState("");

  const publishBlockers = (adminMetadata.admin_publish_blockers as string[]) || [];
  const hasBlockers = publishBlockers.length > 0;

  const handleSave = () => {
    setSaveStatus("saving");
    
    startTransition(async () => {
      try {
        const { error } = await supabase
          .from("blog_drafts")
          .update({
            title,
            excerpt,
            meta_title: metaTitle,
            meta_description: metaDescription,
            slug,
            body_markdown: bodyMarkdown,
            image_url: imageUrl,
          } as unknown as never)
          .eq("id", initialDraft.id);

        if (error) throw error;
        
        setSuccessMessage("Draft saved successfully");
        setSaveStatus("success");
        setTimeout(() => setSaveStatus("idle"), 2000);
        router.refresh(); // Refresh page to update server data
      } catch (err: unknown) {
        console.error("Save error:", err);
        setSaveStatus("error");
        setErrorMessage(err instanceof Error ? err.message : "Failed to save draft");
        setTimeout(() => setSaveStatus("idle"), 3000);
      }
    });
  };

  const handleApprove = () => {
    setSaveStatus("saving");
    startTransition(async () => {
      try {
        const { error } = await supabase
          .from("blog_drafts")
          .update({
            title,
            excerpt,
            meta_title: metaTitle,
            meta_description: metaDescription,
            slug,
            body_markdown: bodyMarkdown,
            image_url: imageUrl,
            status: "approved",
            human_review_required: false,
          } as unknown as never)
          .eq("id", initialDraft.id);

        if (error) throw error;
        
        setSuccessMessage("Draft approved for publishing");
        setSaveStatus("success");
        setTimeout(() => setSaveStatus("idle"), 2000);
        router.refresh();
      } catch (err: unknown) {
        console.error("Approve error:", err);
        setSaveStatus("error");
        setErrorMessage("Failed to approve draft");
        setTimeout(() => setSaveStatus("idle"), 3000);
      }
    });
  };

  const handleDelete = async () => {
    if (!confirm("Are you sure you want to delete this draft? This cannot be undone.")) return;
    setSaveStatus("deleting");
    
    const result = await deleteBlogDraft(initialDraft.id);
    if (result.success) {
      router.push("/admin/blog-drafts");
    } else {
      setSaveStatus("error");
      setErrorMessage(result.error || "Failed to delete draft");
      setTimeout(() => setSaveStatus("idle"), 3000);
    }
  };

  const handleFindSources = async () => {
    setSaveStatus("finding_sources");
    try {
      const res = await fetch("/api/admin/find-sources", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: initialDraft.id })
      });
      const data = await readApiJson<{ error?: string; body_markdown?: string; admin_metadata?: unknown }>(res);
      if (!res.ok) throw new Error(data.error || "Failed to find sources");

      if (typeof data.body_markdown === "string") {
        setBodyMarkdown(data.body_markdown);
      }
      if (data.admin_metadata && typeof data.admin_metadata === "object" && !Array.isArray(data.admin_metadata)) {
        setAdminMetadata(data.admin_metadata as Record<string, unknown>);
      }
      
      setSaveStatus("success");
      setTimeout(() => setSaveStatus("idle"), 2000);
      router.refresh();
    } catch (err: unknown) {
      console.error("Find sources error:", err);
      setSaveStatus("error");
      setErrorMessage(err instanceof Error ? err.message : "Failed to find sources");
      setTimeout(() => setSaveStatus("idle"), 3000);
    }
  };

  const handleUpdateDraft = async () => {
    setSaveStatus("updating_draft");
    try {
      const res = await fetch("/api/admin/update-draft", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: initialDraft.id }),
      });
      const data = await readApiJson<{ error?: string; warning?: string; draft?: Partial<DraftEditorProps["draft"]> }>(res);
      if (!res.ok) throw new Error(data.error || "Failed to update draft");

      const updatedDraft = data.draft;
      if (!updatedDraft) throw new Error("AI returned no updated draft.");

      setTitle(updatedDraft.title || "");
      setExcerpt(updatedDraft.excerpt || "");
      setMetaTitle(updatedDraft.meta_title || "");
      setMetaDescription(updatedDraft.meta_description || "");
      setSlug(updatedDraft.slug || "");
      setBodyMarkdown(updatedDraft.body_markdown || "");
      setImageUrl(updatedDraft.image_url || "");
      setAdminMetadata(updatedDraft.admin_metadata || {});

      setSuccessMessage(data.warning || "Draft updated successfully");
      setSaveStatus("success");
      setTimeout(() => setSaveStatus("idle"), 2000);
      router.refresh();
    } catch (err: unknown) {
      console.error("Update draft error:", err);
      setSaveStatus("error");
      setErrorMessage(err instanceof Error ? err.message : "Failed to update draft");
      setTimeout(() => setSaveStatus("idle"), 3000);
    }
  };

  const isSaving = saveStatus === "saving" || isPending;
  const isDeleting = saveStatus === "deleting";
  const isFindingSources = saveStatus === "finding_sources";
  const isUpdatingDraft = saveStatus === "updating_draft";
  const isBusy = isSaving || isFindingSources || isUpdatingDraft || isDeleting;

  return (
    <div className="space-y-8">
      {/* Save Status Toast */}
      {saveStatus === "success" && (
        <div className="fixed bottom-6 right-6 z-50 flex items-center gap-2 rounded-lg border border-emerald-900/50 bg-emerald-950 px-4 py-3 text-sm font-medium text-emerald-400 shadow-xl shadow-black/50">
          <CheckCircle2 className="h-4 w-4 shrink-0" />
          {successMessage}
        </div>
      )}
      {saveStatus === "error" && (
        <div className="fixed bottom-6 right-6 z-50 flex items-center gap-2 rounded-lg border border-red-900/50 bg-red-950 px-4 py-3 text-sm font-medium text-red-400 shadow-xl shadow-black/50">
          <XCircle className="h-4 w-4 shrink-0" />
          {errorMessage}
        </div>
      )}

      {/* Editor Header / Tabs */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-zinc-800 pb-4">
        <div className="flex gap-2 rounded-lg bg-zinc-900/50 p-1 border border-zinc-800">
          <button
            onClick={() => setActiveTab("edit")}
            className={`flex items-center gap-2 rounded-md px-4 py-2 text-sm font-medium transition ${
              activeTab === "edit"
                ? "bg-zinc-800 text-cyan-400 shadow-sm"
                : "text-zinc-400 hover:text-zinc-200"
            }`}
          >
            <FileText className="h-4 w-4" />
            Edit
          </button>
          <button
            onClick={() => setActiveTab("preview")}
            className={`flex items-center gap-2 rounded-md px-4 py-2 text-sm font-medium transition ${
              activeTab === "preview"
                ? "bg-zinc-800 text-cyan-400 shadow-sm"
                : "text-zinc-400 hover:text-zinc-200"
            }`}
          >
            <Eye className="h-4 w-4" />
            Preview
          </button>
        </div>

        <div className="flex gap-3">
          <button
            onClick={handleFindSources}
            disabled={isBusy}
            className="flex items-center gap-2 rounded-lg border border-zinc-700 bg-zinc-800 px-4 py-2 text-sm font-medium text-white transition hover:bg-zinc-700 disabled:opacity-50"
            title="Let AI find 2-3 more sources and add them to this draft"
          >
            {isFindingSources ? <Loader2 className="h-4 w-4 animate-spin" /> : <Search className="h-4 w-4" />}
            Find More Sources
          </button>

          <button
            onClick={handleUpdateDraft}
            disabled={isBusy}
            className="flex items-center gap-2 rounded-lg border border-cyan-500/40 bg-cyan-500/10 px-4 py-2 text-sm font-semibold text-cyan-200 transition hover:border-cyan-300 hover:bg-cyan-500/20 disabled:opacity-50"
            title="Rewrite this draft using the latest saved source evidence"
          >
            {isUpdatingDraft ? <Loader2 className="h-4 w-4 animate-spin" /> : <RefreshCw className="h-4 w-4" />}
            Update Draft with AI
          </button>

          <button
            onClick={handleSave}
            disabled={isBusy}
            className="flex items-center gap-2 rounded-lg border border-zinc-700 bg-zinc-800 px-4 py-2 text-sm font-medium text-white transition hover:bg-zinc-700 disabled:opacity-50"
          >
            {isSaving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
            Save Draft
          </button>
          
          {initialDraft.status !== "approved" && initialDraft.status !== "published" && (
            <div className="relative group">
              <button
                onClick={handleApprove}
                disabled={isBusy}
                className="flex items-center gap-2 rounded-lg bg-emerald-600 px-4 py-2 text-sm font-medium text-white shadow-lg shadow-emerald-500/20 transition hover:bg-emerald-500 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <CheckCircle2 className="h-4 w-4" />
                Approve
              </button>
              {hasBlockers && (
                <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 hidden w-48 rounded bg-zinc-900 px-3 py-2 text-xs text-amber-400 group-hover:block border border-amber-900/50 shadow-xl">
                  Warnings: {publishBlockers.join(", ")}
                </div>
              )}
            </div>
          )}
          
          <button
            onClick={handleDelete}
            disabled={isBusy}
            className="flex items-center gap-2 rounded-lg border border-red-900/50 bg-red-950/30 px-4 py-2 text-sm font-medium text-red-400 transition hover:bg-red-900/50 hover:text-red-300 disabled:opacity-50"
          >
            {isDeleting ? <Loader2 className="h-4 w-4 animate-spin" /> : <Trash2 className="h-4 w-4" />}
            Delete
          </button>
        </div>
      </div>

      {activeTab === "edit" ? (
        <div className="grid gap-8 lg:grid-cols-3">
          {/* Main Body Editor */}
          <div className="lg:col-span-2 space-y-4">
            <div className="rounded-xl border border-zinc-800 bg-zinc-900/50 p-6">
              <label className="mb-2 block text-sm font-semibold text-zinc-300">
                Main Headline
              </label>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="w-full rounded-lg border border-zinc-700 bg-zinc-950 px-4 py-3 text-lg font-medium text-white focus:border-cyan-500 focus:outline-none focus:ring-1 focus:ring-cyan-500"
                placeholder="Draft title..."
              />
            </div>
            
            <div className="rounded-xl border border-zinc-800 bg-zinc-900/50 p-6">
              <label className="mb-2 flex items-center justify-between text-sm font-semibold text-zinc-300">
                <span>Body (Markdown)</span>
                <span className="text-xs font-normal text-zinc-500">Supports formatting</span>
              </label>
              <textarea
                value={bodyMarkdown}
                onChange={(e) => setBodyMarkdown(e.target.value)}
                rows={24}
                className="w-full rounded-lg border border-zinc-700 bg-zinc-950 px-4 py-3 font-mono text-sm text-zinc-300 leading-relaxed focus:border-cyan-500 focus:outline-none focus:ring-1 focus:ring-cyan-500"
                placeholder="# Introduction..."
              />
            </div>
          </div>

          {/* Sidebar Metadata Editor */}
          <div className="space-y-6">
            {/* Admin Metadata / Quality Signals */}
            {Object.keys(adminMetadata).length > 0 && (
              <div className="rounded-xl border border-zinc-800 bg-zinc-900/50 p-6 space-y-4">
                <h3 className="text-sm font-semibold uppercase tracking-wider text-zinc-400">
                  Pipeline Signals
                </h3>
                <div className="space-y-3 text-sm">
                  {Boolean(adminMetadata.source_completeness) && (
                    <div className="flex justify-between border-b border-zinc-800 pb-2">
                      <span className="text-zinc-500">Source:</span>
                      <span className={adminMetadata.source_completeness === "full_article" ? "text-emerald-400" : "text-amber-400"}>
                        {adminMetadata.source_completeness as string}
                      </span>
                    </div>
                  )}
                  {Boolean(adminMetadata.sensitive_story) && (
                    <div className="flex justify-between border-b border-zinc-800 pb-2">
                      <span className="text-zinc-500">Sensitive:</span>
                      <span className="text-red-400 font-medium">True</span>
                    </div>
                  )}
                  {hasBlockers && (
                    <div className="rounded border border-amber-900/30 bg-amber-950/20 p-3 mt-2">
                      <span className="text-xs font-semibold text-amber-500 uppercase tracking-wider block mb-1">AI Review Warnings</span>
                      <ul className="text-xs text-amber-400 list-disc pl-4 space-y-1">
                        {publishBlockers.map((b: string) => (
                          <li key={b}>{b}</li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>
              </div>
            )}

            <div className="rounded-xl border border-zinc-800 bg-zinc-900/50 p-6 space-y-5">
              <h3 className="text-sm font-semibold uppercase tracking-wider text-zinc-400">
                SEO & Metadata
              </h3>
              
              <div>
                <label className="mb-1 block text-xs font-medium text-zinc-400">SEO Title</label>
                <input
                  type="text"
                  value={metaTitle}
                  onChange={(e) => setMetaTitle(e.target.value)}
                  className="w-full rounded border border-zinc-700 bg-zinc-950 px-3 py-2 text-sm text-zinc-300 focus:border-cyan-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-medium text-zinc-400">Slug</label>
                <input
                  type="text"
                  value={slug}
                  onChange={(e) => setSlug(e.target.value)}
                  className="w-full rounded border border-zinc-700 bg-zinc-950 px-3 py-2 font-mono text-sm text-zinc-300 focus:border-cyan-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-medium text-zinc-400">Featured Image URL</label>
                <input
                  type="text"
                  value={imageUrl}
                  onChange={(e) => setImageUrl(e.target.value)}
                  className="w-full rounded border border-zinc-700 bg-zinc-950 px-3 py-2 text-sm text-zinc-300 focus:border-cyan-500 focus:outline-none"
                  placeholder="https://..."
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-medium text-zinc-400">Excerpt</label>
                <textarea
                  value={excerpt}
                  onChange={(e) => setExcerpt(e.target.value)}
                  rows={4}
                  className="w-full rounded border border-zinc-700 bg-zinc-950 px-3 py-2 text-sm text-zinc-300 focus:border-cyan-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-medium text-zinc-400">Meta Description</label>
                <textarea
                  value={metaDescription}
                  onChange={(e) => setMetaDescription(e.target.value)}
                  rows={3}
                  className="w-full rounded border border-zinc-700 bg-zinc-950 px-3 py-2 text-sm text-zinc-300 focus:border-cyan-500 focus:outline-none"
                />
              </div>
            </div>
          </div>
        </div>
      ) : (
        /* Preview Mode */
        <div className="rounded-xl border border-zinc-800 bg-zinc-950 p-6 lg:p-12 min-h-[600px]">
          <div className="mx-auto max-w-3xl">
            <h1 className="mb-6 font-display text-4xl font-bold text-white tracking-tight">
              {title || "Untitled Draft"}
            </h1>
            
            {excerpt && (
              <p className="mb-10 text-xl text-zinc-400 leading-relaxed border-l-4 border-cyan-500 pl-4">
                {excerpt}
              </p>
            )}

            {imageUrl && (
              <figure className="mb-10">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img 
                  src={imageUrl} 
                  alt={title || "Draft featured image"}
                  className="w-full aspect-[21/9] object-cover rounded-2xl border border-zinc-800"
                />
              </figure>
            )}

            <div className="prose prose-invert prose-blue prose-lg max-w-none">
              <ReactMarkdown>
                {bodyMarkdown || "*No content*"}
              </ReactMarkdown>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
