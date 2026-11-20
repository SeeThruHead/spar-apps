import { Effect, pipe } from "effect"
import { Reactive, View } from "spar"
import { SearchStore } from "./SearchStore.ts"
import { AlertView, ResultRowView, ResultsView, SearchView } from "./SearchView.tsx"

const AlertNotice = View.connect(
  Effect.fnUntraced(function* () {
    const store = yield* SearchStore

    return { text: store.select.alert }
  }),
)(AlertView)

const ResultsList = View.connect(
  Effect.fnUntraced(function* () {
    const store = yield* SearchStore

    return {
      rows: yield* pipe(
        store.select.results,
        Reactive.mapBy(
          (found: { readonly key: string; readonly text: string }) => found.key,
          ResultRowView,
          (found) => ({ text: Reactive.map(found, (now) => now.text) }),
        ),
      ),
    }
  }),
)(ResultsView)

export const Search = View.connect(
  Effect.fnUntraced(function* () {
    const store = yield* SearchStore

    return {
      draft: store.select.draft,
      status: store.select.status,
      busy: store.select.busy,
      alert: yield* pipe(store.select.hasAlert, Reactive.when(AlertNotice, {})),
      list: yield* pipe(store.select.hasResults, Reactive.when(ResultsList, {})),
      onText: store.commands.typed,
      onSubmit: store.commands.submitted(),
    }
  }),
)(SearchView)
