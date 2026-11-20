import { Effect } from "effect"
import { Props, Reactive, View } from "spar"
import { Row, plural } from "./poll.ts"
import { ResultRowView } from "./ResultRowView.tsx"

export const ResultRow = View.taking(
  { item: Props.Reactive(Row) },
  Effect.fnUntraced(function* ({ item }) {
    return {
      label: Reactive.map(item, (row) => `${row.name}: ${plural(row.count)}, ${row.percent}%`),
      name: Reactive.map(item, (row) => row.name),
      value: Reactive.map(item, (row) => String(row.percent)),
      width: Reactive.map(item, (row) => `width: ${row.percent}%`),
    }
  }),
)(ResultRowView)
