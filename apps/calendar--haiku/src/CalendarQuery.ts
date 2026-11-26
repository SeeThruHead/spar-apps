import { Effect, Schema } from "effect"
import { Query } from "spar"
import { CalendarEvent, MonthInput } from "./model.ts"
import { CalendarServer } from "./server/CalendarServer.ts"

export class CalendarQuery extends Query.Tag<CalendarQuery>()("calendar/Events", {
  input: MonthInput,
  success: Schema.Array(CalendarEvent),
  failure: Schema.String,
  load: (month: MonthInput) =>
    Effect.flatMap(CalendarServer, (server) => server.listEvents(month.year, month.month)),
  staleAfter: "24 hours",
  dropAfter: "24 hours",
}) {}
