"use client";

import { useState } from "react";
import { Trash2, Loader2 } from "lucide-react";
import { deleteArticle } from "@/app/admin/actions";

export function DeleteArticleButton({ id }: { id: string }) {
  const [isDeleting, setIsDeleting] = useState(false);

  const handleDelete = async () => {
    if (!confirm("Are you sure you want to delete this article? This action cannot be undone.")) return;
    
    setIsDeleting(true);
    const result = await deleteArticle(id);
    setIsDeleting(false);
    
    if (!result.success) {
      alert(result.error || "Failed to delete article");
    }
  };

  return (
    <button
      type="button"
      onClick={handleDelete}
      disabled={isDeleting}
      className="p-1.5 text-zinc-500 transition hover:text-red-400 disabled:opacity-50"
      title="Delete Article"
    >
      {isDeleting ? <Loader2 className="h-4 w-4 animate-spin" /> : <Trash2 className="h-4 w-4" />}
    </button>
  );
}
