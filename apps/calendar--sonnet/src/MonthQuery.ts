import { Effect, Schema } from "effect"
import { Query } from "spar"
import { CalEvent } from "./api.ts"
import { Server } from "./server/Server.ts"

export class MonthQuery extends Query.Tag<MonthQuery>()("calendar/Month", {
  input: Schema.Struct({ year: Schema.Int, month: Schema.Int }),
  success: Schema.Array(CalEvent),
  failure: Schema.Never,
  load: (input) =>
    Effect.flatMap(Effect.service(Server), (server) => server.listEvents(input.year, input.month)),
  staleAfter: "365 days",
}) {}
