import { Effect, Schema } from "effect"
import { Query } from "spar"
import { CalendarEvent, CalendarServer } from "./server/CalendarServer.ts"

const MonthKey = Schema.Struct({ year: Schema.Int, month: Schema.Int })

export class MonthEvents extends Query.Tag<MonthEvents>()("calendar/MonthEvents", {
  input: MonthKey,
  success: Schema.Array(CalendarEvent),
  failure: Schema.String,
  load: (key: typeof MonthKey.Type) =>
    Effect.flatMap(Effect.service(CalendarServer), (server) =>
      server.listEvents(key.year, key.month),
    ),
  staleAfter: "24 hours",
  dropAfter: "24 hours",
}) {}
