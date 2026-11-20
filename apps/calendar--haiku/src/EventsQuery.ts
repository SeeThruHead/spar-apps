import { Effect, Schema } from "effect"
import { Query } from "spar"
import { CalendarEvent } from "./model.ts"
import { Calendar } from "./server/Calendar.ts"

export const MonthInput = Schema.Struct({ year: Schema.Int, month: Schema.Int })

export class EventsQuery extends Query.Tag<EventsQuery>()("calendar/Events", {
  input: MonthInput,
  success: Schema.Array(CalendarEvent),
  failure: Schema.String,
  load: (input) =>
    Effect.flatMap(Effect.service(Calendar), (calendar) =>
      calendar.listEvents(input.year, input.month),
    ),
  staleAfter: "1 day",
  dropAfter: "1 day",
}) {}
