import { Effect, Option, Schema, pipe } from "effect"
import { Query, Reactive, UiState, View } from "spar"
import { PersonRowView, SearchView } from "./SearchView.tsx"
import { Server } from "./server/Server.ts"

export class SearchQuery extends Query.Tag<SearchQuery>()("people/Search", {
  input: Schema.String,
  success: Schema.Array(Schema.String),
  failure: Schema.Never,
  load: (text) => Effect.flatMap(Effect.service(Server), (server) => server.search(text)),
  staleAfter: "30 seconds",
}) {}

const inputOf = (text: string): Option.Option<string> =>
  text === "" ? Option.none() : Option.some(text)

const stateOf = (text: string, status: Query.Status, count: number): string =>
  text === ""
    ? "Type to search"
    : status === "loaded"
      ? `${count} found for "${text}"`
      : "Searching"

export const Search = View.connect(
  Effect.fnUntraced(function* () {
    const text = yield* UiState.make("text", Schema.String, "")
    const search = yield* SearchQuery.ask(Reactive.map(text, inputOf))
    const textAndStatus = yield* Reactive.zip(text, search.status)
    const all = yield* Reactive.zip(textAndStatus, search.value)

    return {
      state: Reactive.map(all, ([[current, status], found]) =>
        stateOf(current, status, (found ?? []).length),
      ),
      rows: yield* pipe(
        Reactive.map(all, ([[current], found]): ReadonlyArray<string> =>
          current === "" ? [] : (found ?? []),
        ),
        Reactive.mapBy(
          (name: string) => name,
          PersonRowView,
          (name) => ({ name }),
        ),
      ),
      onText: (value: string) => UiState.set(text, value),
    }
  }),
)(SearchView)
