import { Effect, Schema } from "effect"
import { Query, Store } from "spar"
import { CalEvent, MonthInput } from "./model.ts"
import { CalendarServer } from "./server/Server.ts"

export class MonthQuery extends Query.Tag<MonthQuery>()("calendar/Month", {
  input: MonthInput,
  success: Schema.Array(CalEvent),
  failure: Schema.Never,
  load: (input) =>
    Effect.flatMap(Effect.service(CalendarServer), (server) =>
      server.listEvents(input.year, input.month),
    ),
  staleAfter: "1 hour",
}) {}

const State = Schema.Struct({ added: Schema.Array(CalEvent) })

type State = typeof State.Type

const initialState: State = { added: [] }

export class AddedStore extends Store.Tag<AddedStore>()("calendar/Added", {
  state: State,
  initialState,
  actions: {
    added: Store.action(CalEvent, (state: State, event: CalEvent): State => ({
      added: [...state.added, event],
    })),
  },
  selectors: {
    added: Store.selector(Schema.Array(CalEvent), (state: State) => state.added),
  },
}) {}
