"use client";

import { useTransition, useRef } from "react";
import { createSponsoredSignal } from "@/lib/admin/actions";
import { Megaphone } from "lucide-react";

export function CreateSponsorSignalForm() {
  const [isPending, startTransition] = useTransition();
  const formRef = useRef<HTMLFormElement>(null);

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    
    startTransition(async () => {
      try {
        await createSponsoredSignal(formData);
        formRef.current?.reset();
        alert("Sponsored Signal created and pinned to the top!");
      } catch (err) {
        console.error(err);
        alert("Failed to create sponsored signal.");
      }
    });
  };

  return (
    <div className="rounded-lg border border-signal-cyan/30 bg-surface/30 p-5 mb-8">
      <div className="mb-4 flex items-center gap-2 text-signal-cyan">
        <Megaphone className="h-5 w-5" />
        <h3 className="font-bold">Create Sponsored Signal (Billboard)</h3>
      </div>
      <form ref={formRef} onSubmit={handleSubmit} className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
        <div className="lg:col-span-2">
          <label className="mb-1 block text-xs font-medium text-foreground-muted">Headline</label>
          <input
            type="text"
            name="title"
            required
            placeholder="e.g. Acme releases new LLM"
            className="w-full rounded border border-border-subtle bg-background px-3 py-2 text-sm text-foreground focus:border-signal-cyan focus:outline-none"
          />
        </div>
        <div className="lg:col-span-1">
          <label className="mb-1 block text-xs font-medium text-foreground-muted">Link URL</label>
          <input
            type="url"
            name="url"
            required
            placeholder="https://acme.com"
            className="w-full rounded border border-border-subtle bg-background px-3 py-2 text-sm text-foreground focus:border-signal-cyan focus:outline-none"
          />
        </div>
        <div className="lg:col-span-1">
          <label className="mb-1 block text-xs font-medium text-foreground-muted">Sponsor Name</label>
          <input
            type="text"
            name="sponsorName"
            required
            placeholder="e.g. Acme Corp"
            className="w-full rounded border border-border-subtle bg-background px-3 py-2 text-sm text-foreground focus:border-signal-cyan focus:outline-none"
          />
        </div>
        <div className="lg:col-span-1">
          <label className="mb-1 block text-xs font-medium text-foreground-muted">Category</label>
          <select
            name="category"
            required
            className="w-full rounded border border-border-subtle bg-background px-3 py-2 text-sm text-foreground focus:border-signal-cyan focus:outline-none"
          >
            <option value="models">Models</option>
            <option value="tools">Tools</option>
            <option value="companies">Companies</option>
            <option value="latest">Latest</option>
          </select>
        </div>
        <div className="sm:col-span-2 lg:col-span-5 flex justify-end mt-2">
          <button
            type="submit"
            disabled={isPending}
            className="rounded bg-signal-cyan px-6 py-2 text-sm font-bold text-background transition-colors hover:bg-signal-cyan-soft disabled:opacity-50"
          >
            {isPending ? "Publishing..." : "Publish to Top Spot"}
          </button>
        </div>
      </form>
    </div>
  );
}
