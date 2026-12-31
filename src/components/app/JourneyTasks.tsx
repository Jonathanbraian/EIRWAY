"use client";

import { useState } from "react";
import { Link, useRouter } from "@/i18n/navigation";
import { useTranslations } from "next-intl";
import { createClient } from "@/lib/supabase/client";
import { Icon } from "../icons";
import { Badge } from "../ui/Feedback";

export interface TaskItem {
  id: string;
  group: string;
  title: string;
  meta: string;
  urgent: boolean;
  /** Path of the module the task opens, or null for no action. */
  href: string | null;
  done: boolean;
}

/** Grouped checklist. Toggling is optimistic and saved in user_journey_tasks. */
export function JourneyTasks({ userId, groups, tasks: initial }: { userId: string; groups: string[]; tasks: TaskItem[] }) {
  const t = useTranslations("journey");
  const tGroups = useTranslations("journeyGroups");
  const router = useRouter();
  const [tasks, setTasks] = useState(initial);
  const [failed, setFailed] = useState(false);

  async function toggle(task: TaskItem) {
    const next = !task.done;
    setFailed(false);
    setTasks((all) => all.map((x) => (x.id === task.id ? { ...x, done: next } : x)));
    const supabase = createClient();
    const { error } = next
      ? await supabase.from("user_journey_tasks").upsert({ user_id: userId, task_id: task.id }, { onConflict: "user_id,task_id", ignoreDuplicates: true })
      : await supabase.from("user_journey_tasks").delete().eq("user_id", userId).eq("task_id", task.id);
    if (error) {
      setTasks((all) => all.map((x) => (x.id === task.id ? { ...x, done: task.done } : x)));
      setFailed(true);
      return;
    }
    router.refresh(); // keeps the progress card and the Home screen in step
  }

  return (
    <div className="space-y-6">
      {failed && (
        <p role="alert" className="rounded-md border border-danger bg-danger-soft p-3 text-sm font-medium text-danger">
          {t("saveError")}
        </p>
      )}
      {groups.map((g) => {
        const items = tasks.filter((x) => x.group === g);
        if (items.length === 0) return null;
        return (
          <section key={g} aria-labelledby={`grp-${g}`}>
            <h2 id={`grp-${g}`} className="mb-3 text-lg font-bold">
              {tGroups(g)}
            </h2>
            <ul className="divide-y divide-line overflow-hidden rounded-lg border border-line bg-surface">
              {items.map((task) => (
                <li key={task.id} className="flex items-center gap-1 pe-2">
                  <button
                    type="button"
                    role="checkbox"
                    aria-checked={task.done}
                    aria-label={task.title}
                    onClick={() => toggle(task)}
                    className="m-1 flex size-11 shrink-0 items-center justify-center rounded-full"
                  >
                    <span
                      aria-hidden="true"
                      className={`flex size-7 items-center justify-center rounded-full border-2 ${task.done ? "border-deep bg-deep text-on-deep" : "border-muted bg-surface"}`}
                    >
                      {task.done && <Icon name="check" className="size-4" />}
                    </span>
                  </button>
                  <Row task={task} />
                </li>
              ))}
            </ul>
          </section>
        );
      })}
    </div>
  );
}

function Row({ task }: { task: TaskItem }) {
  const t = useTranslations("dashboard");
  const body = (
    <>
      <span className="min-w-0 flex-1 py-3">
        <span className={`block font-semibold ${task.done ? "text-muted line-through" : ""}`}>{task.title}</span>
        <span className="mt-0.5 flex flex-wrap items-center gap-2 text-sm text-muted">
          {task.meta}
          {task.urgent && !task.done && <Badge tone="accent">{t("urgent")}</Badge>}
        </span>
      </span>
      {task.href && <Icon name="arrow" className="size-5 shrink-0 text-muted rtl:-scale-x-100" />}
    </>
  );
  const cls = "flex min-h-11 min-w-0 flex-1 items-center gap-2 rounded-md";
  if (!task.href) return <div className={cls}>{body}</div>;
  return <TaskLink href={task.href} className={`${cls} hover:bg-soft`}>{body}</TaskLink>;
}

function TaskLink({ href, className, children }: { href: string; className: string; children: React.ReactNode }) {
  return (
    <Link href={href as "/app"} className={className}>
      {children}
    </Link>
  );
}
