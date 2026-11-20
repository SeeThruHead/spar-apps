import { Clock, Effect, Schema } from "effect"
import { Query } from "spar"
import { Task } from "./data.ts"
import { Server } from "./server/Server.ts"

const weekdays = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"]

const months = [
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

const greetingFor = (hour: number): string => {
  if (hour >= 5 && hour <= 11) return "Good morning"
  if (hour >= 12 && hour <= 17) return "Good afternoon"
  return "Good evening"
}

export const Moment = Schema.Struct({ greeting: Schema.String, today: Schema.String })

const momentAt = (millis: number): typeof Moment.Type => {
  const when = new Date(millis)

  return {
    greeting: greetingFor(when.getHours()),
    today: `Today is ${weekdays[when.getDay()]}, ${when.getDate()} ${months[when.getMonth()]} ${when.getFullYear()}`,
  }
}

export class NowQuery extends Query.Tag<NowQuery>()("start/Now", {
  input: Schema.Void,
  success: Moment,
  failure: Schema.Never,
  load: () => Effect.map(Clock.currentTimeMillis, momentAt),
  staleAfter: "1 hour",
}) {}

export class TasksQuery extends Query.Tag<TasksQuery>()("start/Tasks", {
  input: Schema.Void,
  success: Schema.Array(Task),
  failure: Schema.Never,
  load: () => Effect.flatMap(Effect.service(Server), (server) => server.newestTasks),
  staleAfter: "1 hour",
}) {}
