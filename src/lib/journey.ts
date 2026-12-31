import { cache } from "react";
import { createClient } from "./supabase/server";
import { MODULES, type ModuleKey } from "./modules";
import type { JourneyStage, LocalizedName } from "./types";

export const JOURNEY_GROUPS = ["documents", "money", "daily_life"] as const;
export type JourneyGroup = (typeof JOURNEY_GROUPS)[number];

export interface JourneyTask {
  id: string;
  group: JourneyGroup;
  sortOrder: number;
  title: LocalizedName;
  meta: LocalizedName;
  urgent: boolean;
  /** Key of the module the task opens (null = no action). */
  module: ModuleKey | null;
  done: boolean;
}

/** Tasks of one stage with the user's completion state, in display order. */
export const getJourney = cache(async (userId: string, stage: JourneyStage): Promise<JourneyTask[]> => {
  const supabase = await createClient();
  const [tasks, done] = await Promise.all([
    supabase
      .from("journey_tasks")
      .select("id, group_code, sort_order, title, meta, urgent, link_module")
      .eq("stage", stage)
      .eq("active", true),
    supabase.from("user_journey_tasks").select("task_id").eq("user_id", userId),
  ]);
  const completed = new Set((done.data ?? []).map((r) => r.task_id as string));
  const rows = (tasks.data ?? []) as {
    id: string;
    group_code: JourneyGroup;
    sort_order: number;
    title: LocalizedName;
    meta: LocalizedName;
    urgent: boolean;
    link_module: string | null;
  }[];
  return rows
    .map((r) => ({
      id: r.id,
      group: r.group_code,
      sortOrder: r.sort_order,
      title: r.title,
      meta: r.meta,
      urgent: r.urgent,
      module: MODULES.find((m) => m.feature === r.link_module)?.key ?? null,
      done: completed.has(r.id),
    }))
    .sort((a, b) => JOURNEY_GROUPS.indexOf(a.group) - JOURNEY_GROUPS.indexOf(b.group) || a.sortOrder - b.sortOrder);
});

export function progressOf(tasks: { done: boolean }[]) {
  const total = tasks.length;
  const done = tasks.filter((t) => t.done).length;
  return { done, total, percent: total === 0 ? 0 : Math.round((done / total) * 100) };
}

/** Next tasks to do: urgent first, then in display order. */
export function nextUp<T extends { done: boolean; urgent: boolean }>(tasks: T[], count = 2): T[] {
  const todo = tasks.filter((t) => !t.done);
  return [...todo.filter((t) => t.urgent), ...todo.filter((t) => !t.urgent)].slice(0, count);
}

export function initialsOf(name: string | null | undefined, email: string | null | undefined): string {
  const words = (name ?? "").trim().split(/\s+/).filter(Boolean);
  if (words.length > 0) return (Array.from(words[0])[0] + (words.length > 1 ? Array.from(words[words.length - 1])[0] : "")).toUpperCase();
  return (Array.from(email ?? "?")[0] ?? "?").toUpperCase();
}
