import { Effect, Option, Schema, pipe } from "effect"
import { Query, Reactive, UiState, View } from "spar"
import { Person, Server, ServerUnreachable } from "./server/Server.ts"
import { PersonView, SearchView } from "./SearchView.tsx"

export class SearchQuery extends Query.Tag<SearchQuery>()("people-search/Search", {
  input: Schema.String,
  success: Schema.Array(Person),
  failure: ServerUnreachable,
  load: (text) => Effect.flatMap(Effect.service(Server), (server) => server.search(text)),
}) {}

const labelOf = (typed: string, status: Query.Status, count: number): string =>
  typed === ""
    ? "Type to search"
    : status === "loaded"
      ? `${count} found for "${typed}"`
      : "Searching"

export const Search = View.connect(
  Effect.fnUntraced(function* () {
    const text = yield* UiState.make("query", Schema.String, "")
    const query = yield* SearchQuery.ask(
      Reactive.map(text, (typed): Option.Option<string> =>
        typed === "" ? Option.none() : Option.some(typed),
      ),
    )
    const pair = yield* Reactive.zip(text, query.value)
    const results = Reactive.map(
      pair,
      ([typed, found]): ReadonlyArray<Person> => (typed === "" ? [] : (found ?? [])),
    )
    const current = yield* Reactive.zip(text, query.status)
    const counted = yield* Reactive.zip(current, results)
    const status = Reactive.map(counted, ([[typed, state], rows]): string =>
      labelOf(typed, state, rows.length),
    )

    return {
      text,
      status,
      results: yield* pipe(
        results,
        Reactive.mapBy(
          (person: Person) => String(person.id),
          PersonView,
          (person) => ({ name: Reactive.map(person, (now) => now.name) }),
        ),
      ),
      onText: (typed: string) => UiState.set(text, typed),
    }
  }),
)(SearchView)
