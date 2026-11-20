import "./styles.css"
import { Effect, Layer, Option, Schema, pipe } from "effect"
import { Reactive, UiState, View } from "spar"
import { SearchQuery } from "./SearchQuery.ts"
import { Directory } from "./server/Directory.ts"
import { ResultView, SearchView } from "./SearchView.tsx"

const typedInput = (typed: string): Option.Option<string> =>
  typed === "" ? Option.none() : Option.some(typed)

const statusOf = (typed: string, found: ReadonlyArray<string> | null): string =>
  typed === ""
    ? "Type to search"
    : found === null
      ? "Searching"
      : `${found.length} found for "${typed}"`

export const Root = View.connect(
  Effect.fnUntraced(function* () {
    const text = yield* UiState.make("text", Schema.String, "")
    const search = yield* SearchQuery.ask(Reactive.map(text, typedInput))
    const shown = yield* Reactive.zip(text, search.value)

    return {
      onType: (typed: string) => UiState.set(text, typed),
      status: Reactive.map(shown, ([typed, found]) => statusOf(typed, found)),
      rows: yield* pipe(
        Reactive.map(search.value, (found) => found ?? []),
        Reactive.mapBy(
          (name: string) => name,
          ResultView,
          (name) => ({ name }),
        ),
      ),
    }
  }),
)(SearchView)

export const layer = SearchQuery.live.pipe(Layer.provide(Directory.layer))
