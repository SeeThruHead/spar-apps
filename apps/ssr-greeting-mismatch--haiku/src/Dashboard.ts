import { Effect, Option, pipe } from "effect"
import { Query, Reactive, View } from "spar"
import { DashboardView, TaskRowView } from "./DashboardView.tsx"
import { InBrowser } from "./InBrowser.ts"
import { OpenCountQuery } from "./OpenCount.ts"
import { starting } from "./server/Tasks.ts"
import type { Task } from "./server/Tasks.ts"

const WEEKDAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"]

const MONTHS = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
]

const nameOf = (names: ReadonlyArray<string>, index: number): string => names[index] ?? ""

const greetingFor = (hour: number): string => {
  if (hour >= 5 && hour <= 11) return "Good morning"
  if (hour >= 12 && hour <= 17) return "Good afternoon"
  return "Good evening"
}

const todayLine = (current: Date): string =>
  `Today is ${nameOf(WEEKDAYS, current.getDay())}, ${current.getDate()} ${nameOf(MONTHS, current.getMonth())} ${current.getFullYear()}`

const countText = (status: Query.Status, value: number | null): string => {
  if (status === "failed") return "Could not count open tasks"
  if (status === "loaded" && value !== null) return value === 1 ? "1 open task" : `${value} open tasks`
  return "Counting open tasks…"
}

const newestFirst = (tasks: ReadonlyArray<Task>): ReadonlyArray<Task> =>
  [...tasks].sort((a, b) => b.created.localeCompare(a.created)).slice(0, 5)

export const Dashboard = View.connect(
  Effect.fnUntraced(function* () {
    const { inBrowser } = yield* InBrowser
    const current = yield* Effect.sync(() => new Date())
    const count = yield* OpenCountQuery.ask(
      Reactive.succeed(inBrowser ? Option.some<void>(undefined) : Option.none<void>()),
    )
    const reading = yield* Reactive.zip(count.status, count.value)

    return {
      greeting: greetingFor(current.getHours()),
      today: todayLine(current),
      status: Reactive.map(reading, ([status, value]) => countText(status, value)),
      busy: Reactive.map(count.status, (status) => status === "waiting" || status === "loading"),
      onRefresh: count.refetch,
      newest: yield* pipe(
        Reactive.succeed(newestFirst(starting)),
        Reactive.mapBy((task: Task) => task.id, TaskRowView, (task, id) => ({
          id,
          label: Reactive.map(task, (now) => `${now.title} (${now.status})`),
        })),
      ),
    }
  }),
)(DashboardView)
