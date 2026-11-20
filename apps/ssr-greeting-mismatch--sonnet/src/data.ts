import { Schema } from "effect"

export const Task = Schema.Struct({
  title: Schema.String,
  status: Schema.Literals(["open", "done"]),
})

export type Task = typeof Task.Type

export type StoredTask = Task & { readonly created: string }

export const allTasks: ReadonlyArray<StoredTask> = [
  { title: "Renew domain", created: "2026-03-02", status: "open" },
  { title: "Write release notes", created: "2026-03-09", status: "done" },
  { title: "Fix login timeout", created: "2026-03-05", status: "open" },
  { title: "Order new laptops", created: "2026-02-26", status: "done" },
  { title: "Plan team offsite", created: "2026-03-11", status: "open" },
  { title: "Update privacy policy", created: "2026-03-07", status: "open" },
  { title: "Review Q1 budget", created: "2026-03-10", status: "done" },
  { title: "Archive old tickets", created: "2026-02-20", status: "done" },
]
