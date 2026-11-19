import { Effect } from "effect"
import { Reactive, View } from "spar"
import { SearchStore } from "./SearchStore.ts"
import { ResultRowView, SearchView } from "./SearchView.tsx"

export const Search = View.connect(
  Effect.fnUntraced(function* () {
    const store = yield* SearchStore

    return {
      status: store.select.status,
      rows: yield* Reactive.mapBy(
        (name: string) => name,
        ResultRowView,
        (name) => ({ name }),
      )(store.select.names),
      onSearch: store.commands.typed,
    }
  }),
)(SearchView)
