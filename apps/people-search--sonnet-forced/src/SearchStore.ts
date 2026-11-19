import { Effect, Schema } from "effect"
import { Store } from "spar"
import { Server } from "./server/Server.ts"

const State = Schema.Struct({
  text: Schema.String,
  names: Schema.Array(Schema.String),
  answeredFor: Schema.String,
})

type State = typeof State.Type

const initialState: State = { text: "", names: [], answeredFor: "" }

const statusOf = (state: State): string =>
  state.text === ""
    ? "Type to search"
    : state.answeredFor === state.text
      ? `${state.names.length} found for "${state.text}"`
      : "Searching"

export class SearchStore extends Store.Tag<SearchStore>()("people/Search", {
  state: State,
  initialState,
  actions: {
    typed: Store.action(Schema.String, (state: State, text: string): State => ({
      ...state,
      text,
    })),
    answered: Store.action(
      Schema.Struct({ text: Schema.String, names: Schema.Array(Schema.String) }),
      (state: State, answer): State => ({
        ...state,
        names: answer.names,
        answeredFor: answer.text,
      }),
    ),
  },
  selectors: {
    names: Store.selector(Schema.Array(Schema.String), (state: State) =>
      state.text === "" ? [] : state.names,
    ),
    status: Store.selector(Schema.String, statusOf),
  },
}) {}

export const searchesOnTyping = Store.after(
  SearchStore.actions.typed,
  Effect.fnUntraced(function* (text: string, _state: State, send) {
    const server = yield* Effect.service(Server)

    yield* text === ""
      ? Effect.void
      : Effect.flatMap(server.search(text), (names) =>
          send(SearchStore.actions.answered, { text, names }),
        )
  }),
)
