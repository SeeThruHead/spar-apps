import { Effect, Option, Schema, pipe } from "effect"
import { Events, Props, Reactive, Router, UiState, View } from "spar"
import type { Bar, Cell, Filter, Line, Region, Row } from "./model.ts"
import {
  BarSchema,
  ReportSchema,
  RowSchema,
  SearchParams,
  barsOf,
  choiceOf,
  filterOf,
  lineLabel,
  linesOf,
  monthOf,
  regionName,
  reportOf,
} from "./model.ts"
import { SalesQuery } from "./SalesQuery.ts"
import { salesRoute } from "./routes.ts"
import {
  BarChartView,
  BarView,
  CellView,
  HeaderView,
  LineChartView,
  LineView,
  LoadingView,
  RangeAlertView,
  ReadyView,
  RowView,
  SalesPageView,
  TableView,
  TooltipView,
} from "./SalesView.tsx"

const RowComponent = View.taking(
  { row: Props.Reactive(RowSchema) },
  Effect.fnUntraced(function* ({ row }) {
    return {
      month: Reactive.map(row, (now) => now.label),
      total: Reactive.map(row, (now) => String(now.total)),
      cells: yield* pipe(
        Reactive.map(row, (now) => now.cells),
        Reactive.mapBy(
          (cell: Cell) => cell.region,
          CellView,
          (cell) => ({ sales: Reactive.map(cell, (now) => now.sales) }),
        ),
      ),
    }
  }),
)(RowView)

const SalesTable = View.taking(
  { report: Props.Reactive(ReportSchema) },
  Effect.fnUntraced(function* ({ report }) {
    return {
      headers: yield* pipe(
        Reactive.map(report, (now) => now.regions),
        Reactive.mapBy(
          (region: Region) => region,
          HeaderView,
          (region) => ({ name: Reactive.map(region, regionName) }),
        ),
      ),
      rows: yield* pipe(
        Reactive.map(report, (now) => now.rows),
        Reactive.mapBy((row: Row) => row.month, RowComponent, (row) => ({ row })),
      ),
    }
  }),
)(TableView)

const BarChart = View.taking(
  { bars: Props.Reactive(Schema.Array(BarSchema)) },
  Effect.fnUntraced(function* ({ bars }) {
    const active = yield* UiState.make("Active bar", Schema.NullOr(Schema.String), null)

    yield* Events.onDocument("keydown", (event) =>
      event.key === "Escape" ? UiState.set(active, null) : [],
    )

    const pair = yield* Reactive.zip(active, bars)

    return {
      bars: yield* pipe(
        bars,
        Reactive.mapBy((bar: Bar) => bar.month, BarView, (bar, month) => ({
          label: Reactive.map(bar, (now) => now.label),
          x: Reactive.map(bar, (now) => now.x),
          y: Reactive.map(bar, (now) => now.y),
          width: Reactive.map(bar, (now) => now.width),
          height: Reactive.map(bar, (now) => now.height),
          onFocus: UiState.set(active, month),
          onBlur: UiState.set(active, null),
          onPointerenter: UiState.set(active, month),
          onPointerleave: UiState.set(active, null),
        })),
      ),
      tooltip: yield* pipe(
        Reactive.map(pair, ([month, list]) => list.some((bar) => bar.month === month)),
        Reactive.when(TooltipView, {
          text: Reactive.map(
            pair,
            ([month, list]) => list.find((bar) => bar.month === month)?.label ?? "",
          ),
        }),
      ),
    }
  }),
)(BarChartView)

const LineChart = View.taking(
  { report: Props.Reactive(ReportSchema) },
  Effect.fnUntraced(function* ({ report }) {
    return {
      label: Reactive.map(report, lineLabel),
      lines: yield* pipe(
        Reactive.map(report, linesOf),
        Reactive.mapBy((line: Line) => line.region, LineView, (line) => ({
          points: Reactive.map(line, (now) => now.points),
        })),
      ),
    }
  }),
)(LineChartView)

const ReadyPanel = View.taking(
  { report: Props.Reactive(ReportSchema) },
  Effect.fnUntraced(function* ({ report }) {
    return {
      total: Reactive.map(report, (now) => String(now.total)),
      table: yield* View.child(SalesTable, { report }),
      bars: yield* View.child(BarChart, { bars: Reactive.map(report, barsOf) }),
      lines: yield* View.child(LineChart, { report }),
    }
  }),
)(ReadyView)

export const SalesPage = View.taking(
  { params: Props.Reactive(SearchParams) },
  Effect.fnUntraced(function* ({ params }) {
    const router = yield* Router.Router
    const filter = Reactive.map(params, filterOf)
    const query = yield* SalesQuery.ask(
      Reactive.map(filter, (now): Option.Option<Filter> =>
        Option.fromNullishOr(now.from > now.to ? null : now),
      ),
    )
    const report = Reactive.map(query.value, (entries) => reportOf(entries ?? []))

    const moveTo = (change: (now: Filter) => Filter) =>
      Effect.gen(function* () {
        const now = yield* filter.get

        yield* router.go(salesRoute, change(now))
      })

    return {
      region: Reactive.map(filter, (now) => now.region),
      from: Reactive.map(filter, (now) => now.from),
      to: Reactive.map(filter, (now) => now.to),
      onRegion: (value: string) => moveTo((now) => ({ ...now, region: choiceOf(value) })),
      onFrom: (value: string) => moveTo((now) => ({ ...now, from: monthOf(value, now.from) })),
      onTo: (value: string) => moveTo((now) => ({ ...now, to: monthOf(value, now.to) })),
      alert: yield* pipe(
        Reactive.map(query.status, (now) => now === "waiting"),
        Reactive.when(RangeAlertView, {}),
      ),
      loading: yield* pipe(
        Reactive.map(query.status, (now) => now === "loading"),
        Reactive.when(LoadingView, {}),
      ),
      ready: yield* pipe(
        Reactive.map(query.status, (now) => now === "loaded"),
        Reactive.when(ReadyPanel, { report }),
      ),
    }
  }),
)(SalesPageView)
