import Link from "next/link";
import { ArrowLeft, Calendar, CheckCircle2 } from "lucide-react";

import { scheduleApprovedBlogDrafts } from "@/app/admin/actions";
import { requireAdminUser } from "@/lib/admin/auth";
import { supabaseAdmin } from "@/lib/supabase/client";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Draft Schedule | AIFreshWire Admin",
  robots: {
    index: false,
    follow: false,
  },
};

type ScheduledDraft = {
  id: string;
  title: string | null;
  status: string | null;
  scheduled_at: string | null;
  source_urls: string[] | null;
};

async function runSchedulerFromPage() {
  "use server";
  await scheduleApprovedBlogDrafts();
}

function formatScheduleDate(value: string | null) {
  if (!value) return "Not scheduled";
  return new Intl.DateTimeFormat("en-US", {
    dateStyle: "medium",
    timeStyle: "short",
    timeZoneName: "short",
  }).format(new Date(value));
}

export default async function BlogDraftSchedulePage() {
  await requireAdminUser();

  const { data } = await supabaseAdmin
    .from("blog_drafts")
    .select("id,title,status,scheduled_at,source_urls")
    .not("scheduled_at", "is", null)
    .order("scheduled_at", { ascending: true })
    .limit(30);

  const scheduledDrafts = (data || []) as unknown as ScheduledDraft[];

  return (
    <div className="container mx-auto max-w-4xl px-4 py-10">
      <Link
        href="/admin/blog-drafts"
        className="mb-8 inline-flex items-center gap-2 text-sm font-medium text-zinc-400 transition hover:text-white"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to Drafts
      </Link>

      <div className="mb-8 flex flex-col gap-4 rounded-2xl border border-zinc-800 bg-zinc-900/60 p-6 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="mb-2 flex items-center gap-2 text-cyan-300">
            <Calendar className="h-4 w-4" />
            <span className="text-xs font-bold uppercase tracking-[0.2em]">
              Editorial Schedule
            </span>
          </div>
          <h1 className="font-display text-3xl font-bold text-white">
            Schedule Approved Drafts
          </h1>
          <p className="mt-2 max-w-xl text-sm leading-relaxed text-zinc-400">
            Queue approved, reviewed drafts into AIFreshWire publishing slots.
            Drafts with unresolved blockers or missing source evidence are skipped.
          </p>
        </div>

        <form action={runSchedulerFromPage}>
          <button
            type="submit"
            className="inline-flex items-center gap-2 rounded-full bg-cyan-400 px-5 py-2.5 text-sm font-semibold text-black transition hover:bg-cyan-300"
          >
            <Calendar className="h-4 w-4" />
            Run Scheduler
          </button>
        </form>
      </div>

      {scheduledDrafts.length === 0 ? (
        <div className="rounded-xl border border-dashed border-zinc-800 bg-zinc-950 p-10 text-center">
          <Calendar className="mx-auto mb-3 h-8 w-8 text-zinc-700" />
          <p className="text-sm font-medium text-zinc-400">
            No scheduled drafts yet.
          </p>
          <p className="mt-1 text-xs text-zinc-600">
            Run the scheduler after approving drafts for publication.
          </p>
        </div>
      ) : (
        <div className="grid gap-3">
          {scheduledDrafts.map((draft) => (
            <div
              key={draft.id}
              className="rounded-xl border border-zinc-800 bg-zinc-900/60 p-5"
            >
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div className="min-w-0">
                  <h2 className="truncate text-sm font-semibold text-zinc-100">
                    {draft.title || "Untitled Draft"}
                  </h2>
                  <p className="mt-1 text-xs text-zinc-500">
                    {draft.source_urls?.length || 0} sources
                  </p>
                </div>
                <div className="flex items-center gap-2 rounded-full border border-emerald-500/20 bg-emerald-500/10 px-3 py-1.5 text-xs font-medium text-emerald-300">
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  {formatScheduleDate(draft.scheduled_at)}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
