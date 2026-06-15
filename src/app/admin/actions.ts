"use server";

import { revalidatePath } from "next/cache";
import { supabaseAdmin } from "@/lib/supabase/client";
import { requireAdminUser } from "@/lib/admin/auth";

type BlogDraftActionRow = {
  id: string;
  source_urls: string[] | null;
  status: string | null;
  human_review_required: boolean | null;
  admin_metadata?: Record<string, unknown> | null;
};

const BEST_PUBLISH_HOURS_UTC = [13, 16, 20];
const ADMIN_REVIEW_WARNING_BLOCKERS = new Set([
  "sensitive_story_needs_review",
  "needs_second_source_or_override",
]);

function nextBestSlot(index: number) {
  const now = new Date();
  const slots: Date[] = [];

  for (let dayOffset = 0; dayOffset < 14; dayOffset += 1) {
    for (const hour of BEST_PUBLISH_HOURS_UTC) {
      const slot = new Date(Date.UTC(
        now.getUTCFullYear(),
        now.getUTCMonth(),
        now.getUTCDate() + dayOffset,
        hour,
        30,
        0,
        0,
      ));
      if (slot.getTime() > now.getTime() + 30 * 60 * 1000) {
        slots.push(slot);
      }
    }
  }

  return slots[index] || slots[slots.length - 1] || new Date(now.getTime() + 24 * 60 * 60 * 1000);
}

function getPublishBlockers(draft: BlogDraftActionRow) {
  return Array.isArray(draft.admin_metadata?.admin_publish_blockers)
    ? draft.admin_metadata.admin_publish_blockers.filter(Boolean).map(String)
    : [];
}

function getHardPublishBlockers(draft: BlogDraftActionRow) {
  return getPublishBlockers(draft).filter((blocker) => !ADMIN_REVIEW_WARNING_BLOCKERS.has(blocker));
}

function canPublishDraft(draft: BlogDraftActionRow, options: { allowAdminReviewWarnings?: boolean } = {}) {
  if (draft.status !== "approved") return "Draft must be approved before publishing.";
  if (draft.human_review_required) return "Draft still requires human review.";
  if ((draft.source_urls?.length || 0) === 0) return "Draft needs source evidence before publishing.";

  const blockers = options.allowAdminReviewWarnings ? getHardPublishBlockers(draft) : getPublishBlockers(draft);
  if (blockers.length > 0) return `Draft has unresolved blockers: ${blockers.join(", ")}`;

  return null;
}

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

export async function publishBlogDraft(id: string) {
  await requireAdminUser();

  const { data, error } = await supabaseAdmin
    .from("blog_drafts")
    .select("id,status,human_review_required,source_urls,admin_metadata")
    .eq("id", id)
    .single();

  if (error || !data) {
    console.error("Error fetching draft for publish:", error);
    return { success: false, error: "Draft not found." };
  }

  const draft = data as unknown as BlogDraftActionRow;
  const blocker = canPublishDraft(draft, { allowAdminReviewWarnings: true });
  if (blocker) return { success: false, error: blocker };

  const now = new Date().toISOString();
  const remainingBlockers = getHardPublishBlockers(draft);
  const adminMetadata = {
    ...(draft.admin_metadata || {}),
    admin_publish_blockers: remainingBlockers,
    admin_review_warnings_overridden: getPublishBlockers(draft).filter((blocker) => ADMIN_REVIEW_WARNING_BLOCKERS.has(blocker)),
    manually_published_at: now,
  };

  const { error: updateError } = await supabaseAdmin
    .from("blog_drafts")
    .update({
      status: "published",
      published_at: now,
      approved_at: now,
      auto_publish: false,
      human_review_required: false,
      admin_metadata: adminMetadata,
    } as unknown as never)
    .eq("id", id);

  if (updateError) {
    console.error("Error publishing blog draft:", updateError);
    return { success: false, error: "Failed to publish draft." };
  }

  revalidatePath("/admin/blog-drafts");
  revalidatePath("/analysis");
  return { success: true };
}

export async function scheduleApprovedBlogDrafts() {
  await requireAdminUser();

  const { data, error } = await supabaseAdmin
    .from("blog_drafts")
    .select("id,status,human_review_required,source_urls,admin_metadata")
    .eq("status", "approved")
    .eq("human_review_required", false)
    .is("scheduled_at", null)
    .order("updated_at", { ascending: true })
    .limit(20);

  if (error) {
    console.error("Error fetching drafts for scheduling:", error);
    return { success: false, error: "Failed to fetch approved drafts." };
  }

  const scheduled: Array<{ id: string; scheduledAt: string }> = [];
  const skipped: Array<{ id: string; reason: string }> = [];

  for (const [index, draft] of ((data || []) as unknown as BlogDraftActionRow[]).entries()) {
    const blocker = canPublishDraft(draft);
    if (blocker) {
      skipped.push({ id: draft.id, reason: blocker });
      continue;
    }

    const scheduledAt = nextBestSlot(index).toISOString();
    const metadata = {
      ...(draft.admin_metadata || {}),
      auto_schedule_reason: "Manually scheduled from admin.",
      auto_scheduled_at: new Date().toISOString(),
      best_time_slot_utc: scheduledAt,
    };

    const { error: updateError } = await supabaseAdmin
      .from("blog_drafts")
      .update({
        scheduled_at: scheduledAt,
        auto_publish: true,
        schedule_reason: "Best-time editorial slot based on AIFreshWire publishing cadence.",
        admin_metadata: metadata,
      } as unknown as never)
      .eq("id", draft.id);

    if (updateError) {
      console.error("Error scheduling blog draft:", draft.id, updateError);
      skipped.push({ id: draft.id, reason: "Failed to schedule draft." });
      continue;
    }

    scheduled.push({ id: draft.id, scheduledAt });
  }

  revalidatePath("/admin/blog-drafts");
  revalidatePath("/admin/blog-drafts/schedule");
  return { success: true, scheduled, skipped };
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
