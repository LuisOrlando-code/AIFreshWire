"use server";

import { revalidatePath } from "next/cache";
import { supabaseAdmin } from "@/lib/supabase/client";
import { requireAdminUser } from "@/lib/admin/auth";

export async function deleteBlogDraft(id: string) {
  await requireAdminUser();

  const { error } = await supabaseAdmin.from("blog_drafts").delete().eq("id", id);
  
  if (error) {
    console.error("Error deleting blog draft:", error);
    return { success: false, error: "Failed to delete draft" };
  }

  revalidatePath("/admin/blog-drafts");
  return { success: true };
}

export async function deleteArticle(id: string) {
  await requireAdminUser();

  const { error } = await supabaseAdmin.from("ai_articles").delete().eq("id", id);
  
  if (error) {
    console.error("Error deleting article:", error);
    return { success: false, error: "Failed to delete article" };
  }

  revalidatePath("/admin");
  return { success: true };
}
