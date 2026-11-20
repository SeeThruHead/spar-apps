import { Context, Effect, Layer, Schema } from "effect"

export const Task = Schema.Struct({
  id: Schema.String,
  title: Schema.String,
  created: Schema.String,
  status: Schema.Literals(["open", "done"]),
})

export type Task = typeof Task.Type

export const starting: ReadonlyArray<Task> = [
  { id: "t1", title: "Renew domain", created: "2026-03-02", status: "open" },
  { id: "t2", title: "Write release notes", created: "2026-03-09", status: "done" },
  { id: "t3", title: "Fix login timeout", created: "2026-03-05", status: "open" },
  { id: "t4", title: "Order new laptops", created: "2026-02-26", status: "done" },
  { id: "t5", title: "Plan team offsite", created: "2026-03-11", status: "open" },
  { id: "t6", title: "Update privacy policy", created: "2026-03-07", status: "open" },
  { id: "t7", title: "Review Q1 budget", created: "2026-03-10", status: "done" },
  { id: "t8", title: "Archive old tickets", created: "2026-02-20", status: "done" },
]

export class Tasks extends Context.Service<
  Tasks,
  { readonly countOpenTasks: Effect.Effect<number> }
>()("dashboard/Tasks") {}

export const TasksLive = Layer.succeed(
  Tasks,
  Tasks.of({
    countOpenTasks: Effect.as(
      Effect.sleep("200 millis"),
      starting.filter((task) => task.status === "open").length,
    ),
  }),
)
