import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

import { supabaseAdmin } from "@/lib/supabase/client";

const BEST_PUBLISH_HOURS_UTC = [13, 16, 20];

type DraftForScheduling = {
  id: string;
  title: string;
  source_urls: string[] | null;
  admin_metadata?: Record<string, unknown> | null;
  scheduled_at?: string | null;
};

function authorizeCron(request: NextRequest) {
  const expected = process.env.CRON_SECRET || process.env.INGEST_SECRET;
  if (!expected) return false;

  const authorization = request.headers.get("authorization");
  const legacyHeader = request.headers.get("x-cron-secret");
  return authorization === `Bearer ${expected}` || legacyHeader === expected;
}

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

function hasPublishableSources(draft: DraftForScheduling) {
  const sourceCount = draft.source_urls?.length || 0;
  const blockers = Array.isArray(draft.admin_metadata?.admin_publish_blockers)
    ? draft.admin_metadata?.admin_publish_blockers
    : [];

  return sourceCount >= 2 && blockers.length === 0;
}

export async function GET(request: NextRequest) {
  if (!authorizeCron(request)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const now = new Date().toISOString();

  const { data: readyDrafts, error: readyError } = await supabaseAdmin
    .from("blog_drafts")
    .select("id,title,source_urls,admin_metadata,scheduled_at")
    .eq("status", "approved")
    .eq("human_review_required", false)
    .is("scheduled_at", null)
    .order("updated_at", { ascending: true })
    .limit(12);

  if (readyError) {
    console.error("[editorial-pipeline] Failed to fetch ready drafts:", readyError);
    return NextResponse.json({ error: "Failed to fetch ready drafts." }, { status: 500 });
  }

  const scheduleResults: Array<{ id: string; scheduledAt: string }> = [];

  for (const [index, draft] of ((readyDrafts || []) as unknown as DraftForScheduling[]).entries()) {
    if (!hasPublishableSources(draft)) continue;

    const scheduledAt = nextBestSlot(index).toISOString();
    const metadata = {
      ...(draft.admin_metadata || {}),
      auto_schedule_reason: "Approved, reviewed, and has sufficient source evidence.",
      auto_scheduled_at: new Date().toISOString(),
      best_time_slot_utc: scheduledAt,
    };

    const { error: scheduleError } = await supabaseAdmin
      .from("blog_drafts")
      .update({
        scheduled_at: scheduledAt,
        auto_publish: true,
        schedule_reason: "Best-time editorial slot based on AIFreshWire publishing cadence.",
        admin_metadata: metadata,
      } as unknown as never)
      .eq("id", draft.id);

    if (scheduleError) {
      console.error("[editorial-pipeline] Failed to schedule draft:", draft.id, scheduleError);
      continue;
    }

    scheduleResults.push({ id: draft.id, scheduledAt });
  }

  const { data: dueDrafts, error: dueError } = await supabaseAdmin
    .from("blog_drafts")
    .select("id,title,source_urls,admin_metadata")
    .eq("status", "approved")
    .eq("human_review_required", false)
    .filter("auto_publish", "eq", "true")
    .filter("scheduled_at", "lte", now)
    .limit(5);

  if (dueError) {
    console.error("[editorial-pipeline] Failed to fetch due drafts:", dueError);
    return NextResponse.json({ error: "Failed to fetch due drafts." }, { status: 500 });
  }

  const published: string[] = [];

  for (const draft of (dueDrafts || []) as unknown as DraftForScheduling[]) {
    if (!hasPublishableSources(draft)) continue;

    const { error: publishError } = await supabaseAdmin
      .from("blog_drafts")
      .update({
        status: "published",
        published_at: now,
        approved_at: now,
        human_review_required: false,
        auto_publish: false,
      } as unknown as never)
      .eq("id", draft.id);

    if (publishError) {
      console.error("[editorial-pipeline] Failed to publish draft:", draft.id, publishError);
      continue;
    }

    published.push(draft.id);
  }

  return NextResponse.json({
    success: true,
    scheduled: scheduleResults,
    published,
    note: "Supabase pg_cron controls this editorial pipeline. Approved drafts are scheduled into AIFreshWire publishing slots and published only after human review is cleared.",
  });
}

export const POST = GET;
