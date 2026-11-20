import { Effect, Schema } from "effect"
import { Query } from "spar"
import { CalendarEvent } from "./calendar.ts"
import { CalendarServer } from "./server/CalendarServer.ts"

export class MonthEvents extends Query.Tag<MonthEvents>()("calendar/MonthEvents", {
  input: Schema.Struct({ year: Schema.Int, month: Schema.Int }),
  success: Schema.Array(CalendarEvent),
  failure: Schema.String,
  load: (input: { readonly year: number; readonly month: number }) =>
    Effect.flatMap(Effect.service(CalendarServer), (server) =>
      server.listEvents(input.year, input.month),
    ),
  staleAfter: "1 day",
  dropAfter: "1 day",
}) {}
