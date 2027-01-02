import type { Metadata } from "next";
import { AdminForm } from "@/components/admin/admin-form";
import { DeleteButton } from "@/components/admin/delete-button";
import { FinishTaskButton } from "@/components/admin/finish-task-button";
import { Empty, Field, inputClass, Panel, Select } from "@/components/admin/ui";
import { addTask, deleteTask } from "@/lib/admin/actions";
import { requireStaff } from "@/lib/admin/auth";
import { labelOf, TASK_KINDS, type SeoTask } from "@/lib/admin/types";
import { dubaiDate, formatDate } from "@/lib/dates";

export const metadata: Metadata = { title: "SEO tasks" };

export default async function Tasks() {
  const { supabase } = await requireStaff("website");
  const [open, done] = await Promise.all([
    supabase.from("seo_tasks").select("*").is("done_on", null).order("due_on", { nullsFirst: false }).order("id").limit(200).throwOnError(),
    supabase.from("seo_tasks").select("*").not("done_on", "is", null).order("done_on", { ascending: false }).order("id", { ascending: false }).limit(100).throwOnError(),
  ]);

  return (
    <div className="space-y-10">
      <section>
        <h2 className="mb-3 text-xl font-semibold tracking-[-0.02em]">To do</h2>
        {open.data.length > 0 ? <TaskList tasks={open.data as SeoTask[]} /> : <Empty>Nothing left to do. Add the next task below.</Empty>}
      </section>

      <Panel title="Add a task" text="Articles to write, websites to ask for a link, reviews to request. Tick “Already done” to keep a record of finished work.">
        <AdminForm action={addTask} submit="Add task" working="Adding…" resetOnSave className="space-y-5">
          <Field label="What to do">
            <input name="title" required maxLength={200} autoComplete="off" className={inputClass} />
          </Field>
          <div className="grid gap-5 sm:grid-cols-2">
            <Field label="Kind of work">
              <Select name="kind" options={TASK_KINDS} />
            </Field>
            <Field label="Do it by (optional)">
              <input type="date" name="due_on" className={inputClass} />
            </Field>
          </div>
          <Field label="Link (optional)">
            <input type="url" name="url" maxLength={500} placeholder="https://" className={inputClass} />
          </Field>
          <Field label="Note (optional)">
            <textarea name="note" rows={2} maxLength={2000} className={inputClass} />
          </Field>
          <label className="flex min-h-11 w-fit cursor-pointer items-center gap-3">
            <input type="checkbox" name="done" className="size-5 accent-palm" />
            Already done
          </label>
        </AdminForm>
      </Panel>

      {done.data.length > 0 && (
        <section>
          <h2 className="mb-3 text-xl font-semibold tracking-[-0.02em]">Done</h2>
          <TaskList tasks={done.data as SeoTask[]} />
        </section>
      )}
    </div>
  );
}

function TaskList({ tasks }: { tasks: SeoTask[] }) {
  const today = dubaiDate();
  return (
    <ul className="divide-y divide-line overflow-hidden rounded-2xl border border-line bg-white">
      {tasks.map(({ id, title, kind, url, note, due_on, done_on }) => (
        <li key={id} className="p-5">
          <h3 className="font-semibold text-pretty break-words">{title}</h3>
          <p className="mt-0.5 flex flex-wrap gap-x-4 text-[0.9375rem] text-ink-soft">
            <span>{labelOf(TASK_KINDS, kind)}</span>
            {done_on ? (
              <span>Done {formatDate(done_on)}</span>
            ) : (
              due_on && (
                <span className={due_on < today ? "font-medium text-danger" : ""}>
                  {due_on < today ? "Was due" : "Due"} {formatDate(due_on)}
                </span>
              )
            )}
          </p>
          {note && <p className="mt-2 max-w-[62ch] whitespace-pre-line text-pretty break-words">{note}</p>}
          <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1">
            <FinishTaskButton id={id} done={Boolean(done_on)} title={title} />
            {url && (
              <a href={url} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-11 items-center px-2 text-[0.9375rem] font-medium text-palm underline underline-offset-4">
                Open link
              </a>
            )}
            <DeleteButton action={deleteTask} id={id} label="Delete" />
          </div>
        </li>
      ))}
    </ul>
  );
}
