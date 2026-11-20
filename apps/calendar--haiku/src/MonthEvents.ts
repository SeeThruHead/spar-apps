import { Effect, Schema } from "effect"
import { Query } from "spar"
import { CalendarEvent } from "./model.ts"
import { CalendarServer } from "./server/Calendar.ts"

export const MonthInput = Schema.Struct({
  year: Schema.Int,
  month: Schema.Int,
})

export class MonthEvents extends Query.Tag<MonthEvents>()("calendar/MonthEvents", {
  input: MonthInput,
  success: Schema.Array(CalendarEvent),
  failure: Schema.String,
  load: (input: typeof MonthInput.Type) =>
    Effect.flatMap(Effect.service(CalendarServer), (server) =>
      server.listEvents(input.year, input.month),
    ),
  staleAfter: "1 hour",
  dropAfter: "1 hour",
}) {}
