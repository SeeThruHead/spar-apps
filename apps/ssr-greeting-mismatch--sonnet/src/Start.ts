import { Effect, pipe } from "effect"
import { Props, Reactive, View } from "spar"
import { Task } from "./data.ts"
import { CountStore } from "./CountStore.ts"
import { NowQuery, TasksQuery } from "./Queries.ts"
import { StartView, TaskRowView } from "./StartView.tsx"

const TaskRow = View.taking(
  { task: Props.Reactive(Task) },
  ({ task }) =>
    Effect.succeed({
      text: Reactive.map(task, (found) => `${found.title} (${found.status})`),
    }),
)(TaskRowView)

export const Start = View.connect(
  Effect.fnUntraced(function* () {
    const now = yield* NowQuery.ask()
    const tasks = yield* TasksQuery.ask()
    const count = yield* CountStore

    const rows = yield* pipe(
      Reactive.map(tasks.value, (loaded) => loaded ?? []),
      Reactive.mapBy(
        (task: typeof Task.Type) => task.title,
        TaskRow,
        (task) => ({ task }),
      ),
    )

    return {
      greeting: Reactive.map(now.value, (moment) => moment?.greeting ?? ""),
      today: Reactive.map(now.value, (moment) => moment?.today ?? ""),
      countText: count.select.text,
      busy: count.select.busy,
      onRefresh: count.commands.refreshClicked(),
      rows,
    }
  }),
)(StartView)
