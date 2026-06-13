"use client";

import { useState, useTransition } from "react";
import { generateNewsletter } from "@/lib/admin/actions";
import { FileText, Copy, Check, Loader2, Code, Eye } from "lucide-react";
import { DashboardCard } from "@/components/cards/DashboardCard";

export function NewsletterGenerator() {
  const [isPending, startTransition] = useTransition();
  const [content, setContent] = useState<{ markdown: string; html: string } | null>(null);
  const [viewMode, setViewMode] = useState<"markdown" | "html">("html");
  const [copied, setCopied] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleGenerate = () => {
    setError(null);
    startTransition(async () => {
      try {
        const result = await generateNewsletter();
        setContent(result);
      } catch (e: unknown) {
        setError(e instanceof Error ? e.message : "Failed to generate newsletter.");
      }
    });
  };

  const handleCopy = () => {
    if (content) {
      navigator.clipboard.writeText(viewMode === "markdown" ? content.markdown : content.html);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  return (
    <DashboardCard>
      <div className="p-6">
        <div className="flex items-center gap-3 mb-6">
          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-signal-cyan/10 text-signal-cyan">
            <FileText className="h-5 w-5" />
          </div>
          <div>
            <h2 className="text-xl font-bold text-foreground">Automated Newsletter</h2>
            <p className="text-sm text-foreground-muted">Generate a markdown briefing from this week&apos;s top signals.</p>
          </div>
        </div>

        {!content ? (
          <div className="flex flex-col items-center justify-center rounded-lg border border-dashed border-border-subtle p-12 text-center">
            <FileText className="mb-4 h-8 w-8 text-foreground-muted" />
            <h3 className="mb-2 text-sm font-bold text-foreground">No Briefing Generated</h3>
            <p className="mb-6 max-w-sm text-xs text-foreground-muted">
              Click below to aggregate the top 5 articles and generate a formatted Markdown newsletter ready for sending.
            </p>
            <button
              onClick={handleGenerate}
              disabled={isPending}
              className="inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-md bg-signal-cyan px-4 py-2 text-sm font-bold text-background transition-colors hover:bg-signal-cyan/90 disabled:pointer-events-none disabled:opacity-50"
            >
              {isPending && <Loader2 className="h-4 w-4 animate-spin" />}
              {isPending ? "Generating..." : "Generate Briefing"}
            </button>
            {error && <p className="mt-4 text-xs text-red-500">{error}</p>}
          </div>
        ) : (
          <div className="flex flex-col space-y-4">
            <div className="flex items-center justify-between border-b border-border-subtle pb-4">
              <div className="flex space-x-1 bg-surface-elevated p-1 rounded-md border border-border-subtle">
                <button
                  onClick={() => setViewMode("html")}
                  className={`flex items-center gap-2 px-3 py-1.5 rounded text-xs font-bold transition-colors ${viewMode === "html" ? "bg-surface text-foreground shadow-sm" : "text-foreground-muted hover:text-foreground-secondary"}`}
                >
                  <Eye className="w-3.5 h-3.5" /> Preview
                </button>
                <button
                  onClick={() => setViewMode("markdown")}
                  className={`flex items-center gap-2 px-3 py-1.5 rounded text-xs font-bold transition-colors ${viewMode === "markdown" ? "bg-surface text-foreground shadow-sm" : "text-foreground-muted hover:text-foreground-secondary"}`}
                >
                  <Code className="w-3.5 h-3.5" /> Markdown
                </button>
              </div>
              <div className="flex items-center gap-2">
                <button
                  onClick={handleGenerate}
                  disabled={isPending}
                  className="inline-flex items-center gap-1.5 text-xs font-medium text-foreground-muted hover:text-foreground transition-colors disabled:opacity-50"
                >
                  {isPending && <Loader2 className="w-3 h-3 animate-spin" />}
                  Regenerate
                </button>
                <button
                  onClick={handleCopy}
                  className="inline-flex items-center justify-center gap-2 rounded-md bg-signal-cyan px-3 py-1.5 text-xs font-bold text-background transition-colors hover:bg-signal-cyan/90"
                >
                  {copied ? (
                    <><Check className="h-3 w-3" /> Copied</>
                  ) : (
                    <><Copy className="h-3 w-3" /> Copy {viewMode === "markdown" ? "Markdown" : "HTML"}</>
                  )}
                </button>
              </div>
            </div>
            
            <div className="relative rounded-md border border-border-subtle bg-surface overflow-hidden h-[500px]">
              {viewMode === "markdown" ? (
                <pre className="whitespace-pre-wrap font-mono text-[11px] leading-relaxed text-foreground-secondary h-full p-4 overflow-y-auto custom-scrollbar">
                  {content.markdown}
                </pre>
              ) : (
                <div 
                  className="h-full w-full overflow-y-auto custom-scrollbar bg-[#050505]"
                  dangerouslySetInnerHTML={{ __html: content.html }}
                />
              )}
            </div>
          </div>
        )}
      </div>
    </DashboardCard>
  );
}
