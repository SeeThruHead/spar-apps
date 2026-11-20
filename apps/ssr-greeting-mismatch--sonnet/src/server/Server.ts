import { Context, Effect, Layer } from "effect"
import { allTasks } from "../data.ts"
import type { Task } from "../data.ts"

export class Server extends Context.Service<
  Server,
  {
    readonly countOpenTasks: Effect.Effect<number>
    readonly newestTasks: Effect.Effect<ReadonlyArray<Task>>
  }
>()("start/Server") {
  static readonly layer = Layer.succeed(
    Server,
    Server.of({
      countOpenTasks: Effect.as(
        Effect.sleep("200 millis"),
        allTasks.filter((task) => task.status === "open").length,
      ),
      newestTasks: Effect.succeed(
        [...allTasks]
          .sort((a, b) => b.created.localeCompare(a.created))
          .slice(0, 5)
          .map((task) => ({ title: task.title, status: task.status })),
      ),
    }),
  )
}
