"use client";

import { useTransition } from "react";
import { Star } from "lucide-react";
import { toggleArticleFeatured } from "@/lib/admin/actions";

export function FeatureButton({ id, isFeatured }: { id: string; isFeatured: boolean }) {
  const [isPending, startTransition] = useTransition();

  const handleToggle = () => {
    startTransition(async () => {
      try {
        await toggleArticleFeatured(id, !isFeatured);
      } catch (err) {
        console.error("Failed to toggle feature:", err);
        alert("Failed to update featured status.");
      }
    });
  };

  return (
    <button
      onClick={handleToggle}
      disabled={isPending}
      className={`inline-flex items-center gap-1.5 rounded border px-2 py-1 text-xs font-bold transition-colors ${
        isFeatured
          ? "border-signal-cyan bg-signal-cyan/10 text-signal-cyan hover:bg-signal-cyan/20"
          : "border-border-subtle bg-surface text-foreground-muted hover:border-signal-cyan/40 hover:text-signal-cyan"
      } ${isPending ? "opacity-50 cursor-not-allowed" : ""}`}
    >
      <Star className={`h-3 w-3 ${isFeatured ? "fill-signal-cyan" : ""}`} />
      {isFeatured ? "FEATURED" : "Feature"}
    </button>
  );
}
