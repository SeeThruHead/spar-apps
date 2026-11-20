import { Effect, Schema } from "effect"
import { Query } from "spar"
import { Tasks } from "./server/Tasks.ts"

export class OpenCountQuery extends Query.Tag<OpenCountQuery>()("dashboard/OpenCount", {
  input: Schema.Void,
  success: Schema.Int,
  failure: Schema.String,
  load: () => Effect.flatMap(Effect.service(Tasks), (tasks) => tasks.countOpenTasks),
  staleAfter: "30 seconds",
}) {}
