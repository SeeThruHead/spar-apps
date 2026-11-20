import { Effect, Option, Schema } from "effect"
import {
  For,
  Props,
  Reactive,
  Router,
  Show,
  UiState,
  compose,
  withHandlers,
  withKey,
  withProps,
  withQuery,
  withStore,
  withUiState,
} from "spar"
import { filterOf, monthOptions, regionOptions } from "./domain.ts"
import type { Entry, Filter } from "./domain.ts"
import { filterOfSelect } from "./form.ts"
import { emptyModel, isBackwards, modelOf } from "./model.ts"
import type { Bar, Cell, Line, Model, Row } from "./model.ts"
import { SalesQuery } from "./SalesQuery.ts"
import { Search, salesRoute } from "./routes.ts"

type Params = { readonly params: Reactive.Reactive<typeof Search.Type> }

type Filtered = { readonly filter: Reactive.Reactive<Filter> }

type Loaded = Filtered & {
  readonly sales: { readonly value: Reactive.Reactive<ReadonlyArray<Entry> | null> }
}

type Tipped = {
  readonly tip: Reactive.Reactive<string>
  readonly bars: Reactive.Reactive<ReadonlyArray<Bar>>
}

const inputOf = (filter: Filter): Option.Option<Filter> =>
  isBackwards(filter) ? Option.none() : Option.some(filter)

const stateOf = (filter: Filter, entries: ReadonlyArray<Entry> | null): string => {
  if (isBackwards(filter)) return "invalid"

  return entries === null ? "loading" : "ready"
}

const modelFor = (filter: Filter, entries: ReadonlyArray<Entry> | null): Model =>
  isBackwards(filter) || entries === null ? emptyModel : modelOf(filter, entries)

const headersOf = (model: Model) => model.headers
const rowsOf = (model: Model) => model.rows
const barsOf = (model: Model) => model.bars
const linesOf = (model: Model) => model.lines
const totalOf = (model: Model) => model.total
const lineLabelOf = (model: Model) => model.lineLabel
const cellsOf = (row: Row) => row.cells
const textOf = (cell: Cell) => cell.text
const cellKey = (cell: Cell) => cell.id
const rowKey = (row: Row) => row.id
const barKey = (bar: Bar) => bar.label
const lineKey = (line: Line) => line.id
const pointsOf = (line: Line) => line.points
const labelOf = (option: { readonly label: string }) => option.label
const xOf = (bar: Bar) => bar.x
const yOf = (bar: Bar) => bar.y
const widthOf = (bar: Bar) => bar.width
const heightOf = (bar: Bar) => bar.height
const isLoading = (state: string) => state === "loading"
const isReady = (state: string) => state === "ready"
const isInvalid = (state: string) => state === "invalid"
const isShown = (text: string) => text !== ""

const withFilter = (props: Params) =>
  Effect.succeed({ filter: Reactive.map(props.params, filterOf) })

const withModel = (props: Loaded) =>
  Effect.map(Reactive.zip(props.filter, props.sales.value), (pair) => {
    const state = Reactive.map(pair, ([filter, entries]) => stateOf(filter, entries))
    const model = Reactive.map(pair, ([filter, entries]) => modelFor(filter, entries))

    return {
      loading: Reactive.map(state, isLoading),
      ready: Reactive.map(state, isReady),
      invalid: Reactive.map(state, isInvalid),
      headers: Reactive.map(model, headersOf),
      rows: Reactive.map(model, rowsOf),
      bars: Reactive.map(model, barsOf),
      lines: Reactive.map(model, linesOf),
      total: Reactive.map(model, totalOf),
      lineLabel: Reactive.map(model, lineLabelOf),
    }
  })

const withTooltip = (props: Tipped) =>
  Effect.map(Reactive.zip(props.tip, props.bars), (pair) => {
    const tooltip = Reactive.map(pair, ([tip, bars]) =>
      bars.some((bar) => bar.label === tip) ? tip : "",
    )

    return { tooltip, tooltipShown: Reactive.map(tooltip, isShown) }
  })

const withData = compose(
  withProps({ params: Props.Reactive(Search) }),
  withFilter,
  withQuery("sales", SalesQuery, (props) => Reactive.map(props.filter, inputOf)),
  withModel,
)

export const Dashboard = compose(
  withData,
  withUiState("tip", Schema.String, ""),
  withTooltip,
  withStore(Router.Router, (router) => ({
    onFilter: (filter: Filter) => router.go(salesRoute, filter),
  })),
  withHandlers((props) => ({
    onShow: (label: string) => UiState.set(props.tip, label),
    onHide: UiState.set(props.tip, ""),
  })),
  withKey("Escape", (props) => props.onHide),
)((props) => (
  <main class="dashboard">
    <h1>Sales</h1>
    <form class="filters">
      <select
        name="region"
        aria-label="Region"
        onChange={(event) => props.onFilter(filterOfSelect(event.currentTarget))}
      >
        <For each={regionOptions} by={(option) => option.value}>
          {(option, value) => (
            <option value={value} selected={Reactive.map(props.filter, (now) => now.region === value)}>
              {Reactive.map(option, labelOf)}
            </option>
          )}
        </For>
      </select>
      <select
        name="from"
        aria-label="From"
        onChange={(event) => props.onFilter(filterOfSelect(event.currentTarget))}
      >
        <For each={monthOptions} by={(option) => option.value}>
          {(option, value) => (
            <option value={value} selected={Reactive.map(props.filter, (now) => now.from === value)}>
              {Reactive.map(option, labelOf)}
            </option>
          )}
        </For>
      </select>
      <select
        name="to"
        aria-label="To"
        onChange={(event) => props.onFilter(filterOfSelect(event.currentTarget))}
      >
        <For each={monthOptions} by={(option) => option.value}>
          {(option, value) => (
            <option value={value} selected={Reactive.map(props.filter, (now) => now.to === value)}>
              {Reactive.map(option, labelOf)}
            </option>
          )}
        </For>
      </select>
    </form>
    <Show when={props.invalid}>
      <p role="alert">The start month is after the end month</p>
    </Show>
    <Show when={props.loading}>
      <p>Loading sales…</p>
    </Show>
    <Show when={props.ready}>
      <div class="results">
        <table aria-label="Monthly sales">
          <thead>
            <tr>
              <For each={props.headers} by={cellKey}>
                {(cell) => <th scope="col">{Reactive.map(cell, textOf)}</th>}
              </For>
            </tr>
          </thead>
          <tbody>
            <For each={props.rows} by={rowKey}>
              {(row) => (
                <tr>
                  <For each={Reactive.map(row, cellsOf)} by={cellKey}>
                    {(cell) => <td>{Reactive.map(cell, textOf)}</td>}
                  </For>
                </tr>
              )}
            </For>
          </tbody>
        </table>
        <output role="status" aria-label="Total sales">
          {props.total}
        </output>
        <svg role="group" aria-label="Monthly totals" viewBox="0 0 600 300" width="600" height="300">
          <line x1="20" y1="270" x2="580" y2="270" stroke="currentColor" />
          <For each={props.bars} by={barKey}>
            {(bar, id) => (
              <rect
                role="img"
                aria-label={id}
                tabindex="0"
                class="bar"
                x={Reactive.map(bar, xOf)}
                y={Reactive.map(bar, yOf)}
                width={Reactive.map(bar, widthOf)}
                height={Reactive.map(bar, heightOf)}
                onPointerenter={props.onShow(id)}
                onPointerleave={props.onHide}
                onMouseenter={props.onShow(id)}
                onMouseleave={props.onHide}
                onFocus={props.onShow(id)}
                onBlur={props.onHide}
              />
            )}
          </For>
        </svg>
        <Show when={props.tooltipShown}>
          <div role="tooltip" class="tooltip">
            {props.tooltip}
          </div>
        </Show>
        <svg role="img" aria-label={props.lineLabel} viewBox="0 0 600 300" width="600" height="300">
          <For each={props.lines} by={lineKey}>
            {(line, id) => (
              <polyline class={`line line-${id}`} fill="none" points={Reactive.map(line, pointsOf)} />
            )}
          </For>
        </svg>
      </div>
    </Show>
  </main>
))
