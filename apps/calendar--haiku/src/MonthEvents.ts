import { Effect, Schema } from "effect"
import { Query } from "spar"
import { Entry } from "./calendar.ts"
import { CalendarServer } from "./server/CalendarServer.ts"

export class CalendarUnavailable extends Schema.TaggedError<
  CalendarUnavailable,
  { readonly brand: unique symbol }
>()("CalendarUnavailable", {}) {}

export class MonthEvents extends Query.Tag<MonthEvents>()("calendar/MonthEvents", {
  input: Schema.String,
  success: Schema.Array(Entry),
  failure: CalendarUnavailable,
  load: (key: string) =>
    Effect.flatMap(Effect.service(CalendarServer), (server) =>
      server.listEvents(Number(key.slice(0, 4)), Number(key.slice(5, 7))),
    ),
  staleAfter: "1000 days",
  dropAfter: "1000 days",
}) {}
