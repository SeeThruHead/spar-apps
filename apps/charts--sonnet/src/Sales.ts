import { Effect, Option, Schema, pipe } from "effect"
import { Events, Props, Reactive, Router, UiState, View } from "spar"
import { Bar, Cell, Line, Model, Row, buildModel, emptyModel, fits, isOrdered } from "./domain.ts"
import type { Entry, Filter } from "./domain.ts"
import { monthIds, regionIds } from "./domain.ts"
import { Params, salesRoute } from "./routes.ts"
import { SalesQuery } from "./SalesQuery.ts"
import {
  AlertView,
  BarChartView,
  BarView,
  CellView,
  HeaderCellView,
  LineChartView,
  LineView,
  LoadingView,
  ResultsView,
  SalesPageView,
  TableRowView,
  TableView,
  TooltipView,
} from "./SalesView.tsx"

const choose = (value: string | undefined, allowed: ReadonlyArray<string>, fallback: string) =>
  value !== undefined && allowed.includes(value) ? value : fallback

const toFilter = (params: typeof Params.Type): Filter => ({
  region: choose(params.region, ["all", ...regionIds], "all"),
  from: choose(params.from, monthIds, "2026-01"),
  to: choose(params.to, monthIds, "2026-06"),
})

const asked = (filter: Filter): Option.Option<Filter> =>
  isOrdered(filter) ? Option.some(filter) : Option.none()

type Sales = readonly [Filter, ReadonlyArray<Entry> | null]

const phaseOf = ([filter, entries]: Sales): "invalid" | "loading" | "ready" => {
  if (!isOrdered(filter)) return "invalid"

  return entries !== null && fits(filter, entries) ? "ready" : "loading"
}

const modelOf = ([filter, entries]: Sales): Model =>
  entries !== null && isOrdered(filter) && fits(filter, entries)
    ? buildModel(filter, entries)
    : emptyModel

const Loading = View.connect(() => Effect.succeed({}))(LoadingView)

const Alert = View.connect(() => Effect.succeed({}))(AlertView)

const Cells = View.taking(
  { row: Props.Reactive(Row) },
  Effect.fnUntraced(function* ({ row }) {
    return {
      label: Reactive.map(row, (now) => now.label),
      total: Reactive.map(row, (now) => String(now.total)),
      cells: yield* pipe(
        Reactive.map(row, (now) => now.cells),
        Reactive.mapBy(
          (cell: Cell) => cell.key,
          CellView,
          (cell) => ({ value: Reactive.map(cell, (now) => String(now.value)) }),
        ),
      ),
    }
  }),
)(TableRowView)

const Table = View.taking(
  { model: Props.Reactive(Model) },
  Effect.fnUntraced(function* ({ model }) {
    return {
      headers: yield* pipe(
        Reactive.map(model, (now) => now.headers),
        Reactive.mapBy(
          (name: string) => name,
          HeaderCellView,
          (name) => ({ name }),
        ),
      ),
      rows: yield* pipe(
        Reactive.map(model, (now) => now.rows),
        Reactive.mapBy(
          (row: Row) => row.month,
          Cells,
          (row) => ({ row }),
        ),
      ),
    }
  }),
)(TableView)

const Tooltip = View.taking(
  { text: Props.Reactive(Schema.String) },
  ({ text }) => Effect.succeed({ text }),
)(TooltipView)

const BarChart = View.taking(
  { model: Props.Reactive(Model) },
  Effect.fnUntraced(function* ({ model }) {
    const active = yield* UiState.make("active bar", Schema.NullOr(Schema.String), null)
    const pair = yield* Reactive.zip(active, model)

    yield* Events.onDocument("keydown", (event) =>
      event.key === "Escape" ? UiState.set(active, null) : [],
    )

    return {
      bars: yield* pipe(
        Reactive.map(model, (now) => now.bars),
        Reactive.mapBy(
          (bar: Bar) => bar.month,
          BarView,
          (bar, key) => ({
            name: Reactive.map(bar, (now) => now.name),
            x: Reactive.map(bar, (now) => String(now.x)),
            y: Reactive.map(bar, (now) => String(now.y)),
            width: Reactive.map(bar, (now) => String(now.width)),
            height: Reactive.map(bar, (now) => String(now.height)),
            onEnter: UiState.set(active, key),
            onLeave: UiState.set(active, null),
            onFocus: UiState.set(active, key),
            onBlur: UiState.set(active, null),
          }),
        ),
      ),
      tooltip: yield* pipe(
        Reactive.map(active, (key) => key !== null),
        Reactive.when(Tooltip, {
          text: Reactive.map(
            pair,
            ([key, now]) => now.bars.find((bar) => bar.month === key)?.name ?? "",
          ),
        }),
      ),
    }
  }),
)(BarChartView)

const LineChart = View.taking(
  { model: Props.Reactive(Model) },
  Effect.fnUntraced(function* ({ model }) {
    return {
      label: Reactive.map(model, (now) => now.lineLabel),
      lines: yield* pipe(
        Reactive.map(model, (now) => now.lines),
        Reactive.mapBy(
          (line: Line) => line.region,
          LineView,
          (line) => ({
            points: Reactive.map(line, (now) => now.points),
            color: Reactive.map(line, (now) => now.color),
          }),
        ),
      ),
    }
  }),
)(LineChartView)

const Results = View.taking(
  { model: Props.Reactive(Model) },
  Effect.fnUntraced(function* ({ model }) {
    return {
      total: Reactive.map(model, (now) => String(now.total)),
      table: yield* View.child(Table, { model }),
      bars: yield* View.child(BarChart, { model }),
      lines: yield* View.child(LineChart, { model }),
    }
  }),
)(ResultsView)

export const SalesPage = View.taking(
  { params: Props.Reactive(Params) },
  Effect.fnUntraced(function* ({ params }) {
    const router = yield* Router.Router
    const filter = Reactive.map(params, toFilter)
    const sales = yield* SalesQuery.ask(Reactive.map(filter, asked))
    const state = yield* Reactive.zip(filter, sales.value)
    const phase = Reactive.map(state, phaseOf)
    const model = Reactive.map(state, modelOf)
    const go = (change: (now: Filter) => Filter) =>
      Effect.flatMap(filter.get, (now) => router.go(salesRoute, change(now)))

    return {
      region: Reactive.map(filter, (now) => now.region),
      from: Reactive.map(filter, (now) => now.from),
      to: Reactive.map(filter, (now) => now.to),
      onRegion: (region: string) => go((now) => ({ ...now, region })),
      onFrom: (from: string) => go((now) => ({ ...now, from })),
      onTo: (to: string) => go((now) => ({ ...now, to })),
      loading: yield* pipe(
        Reactive.map(phase, (now) => now === "loading"),
        Reactive.when(Loading, {}),
      ),
      alert: yield* pipe(
        Reactive.map(phase, (now) => now === "invalid"),
        Reactive.when(Alert, {}),
      ),
      results: yield* pipe(
        Reactive.map(phase, (now) => now === "ready"),
        Reactive.when(Results, { model }),
      ),
    }
  }),
)(SalesPageView)
