import { Effect, Schema } from "effect"
import {
  For,
  Props,
  Reactive,
  Router,
  Show,
  UiState,
  View,
  compose,
  withEffectProps,
  withHandlers,
  withKey,
  withProps,
  withQuery,
  withUiState,
} from "spar"
import { SalesParams } from "./api.ts"
import type { Answer, Cell, Filter, Row } from "./domain.ts"
import { filterOf, monthChoices, pick, regionChoices, requestOf, viewOf } from "./domain.ts"
import { salesRoute } from "./routes.ts"
import { SalesQuery } from "./SalesQuery.ts"

const withNavigation = withEffectProps(
  Effect.fnUntraced(function* (props: { readonly filter: Reactive.Reactive<Filter> }) {
    const router = yield* Router.Router
    const change = (update: Partial<Filter>) =>
      Effect.map(props.filter.get, (now) => router.go(salesRoute, { ...now, ...update }))

    return {
      onRegion: (value: string) => change({ region: pick(regionChoices, "all", value) }),
      onFrom: (value: string) => change({ from: pick(monthChoices, "2026-01", value) }),
      onTo: (value: string) => change({ to: pick(monthChoices, "2026-06", value) }),
    }
  }),
)

const cellsOf = (row: Reactive.Reactive<Row>): Reactive.Reactive<ReadonlyArray<Cell>> =>
  Reactive.map(row, (now) => now.cells)

const withView = withEffectProps(
  Effect.fnUntraced(function* (props: {
    readonly filter: Reactive.Reactive<Filter>
    readonly sales: { readonly result: Reactive.Reactive<Answer> }
  }) {
    const both = yield* Reactive.zip(props.filter, props.sales.result)
    const view = Reactive.map(both, ([filter, answer]) => viewOf(filter, answer))

    return {
      ready: Reactive.map(view, (now) => now.ready),
      loading: Reactive.map(view, (now) => now.loading),
      backwards: Reactive.map(view, (now) => now.backwards),
      heads: Reactive.map(view, (now) => now.heads),
      rows: Reactive.map(view, (now) => now.rows),
      total: Reactive.map(view, (now) => now.total),
      bars: Reactive.map(view, (now) => now.bars),
      lines: Reactive.map(view, (now) => now.lines),
      lineLabel: Reactive.map(view, (now) => now.lineLabel),
    }
  }),
)

export const SalesPage = compose(
  withProps({ params: Props.Reactive(SalesParams) }),
  withHandlers((props) => ({ filter: Reactive.map(props.params, filterOf) })),
  withQuery("sales", SalesQuery, (props) => Reactive.map(props.filter, requestOf)),
  withUiState("active", Schema.String, ""),
  withNavigation,
  withView,
  withHandlers((props) => ({
    region: Reactive.map(props.filter, (now) => now.region),
    from: Reactive.map(props.filter, (now) => now.from),
    to: Reactive.map(props.filter, (now) => now.to),
  })),
  withKey("Escape", (props) => UiState.set(props.active, "")),
)((props) => (
  <div class="sales">
    <h1>Sales</h1>
    <p class="filters">
      <label for="sales-region">Region</label>{" "}
      <select
        id="sales-region"
        value={props.region}
        onChange={(event) => props.onRegion(event.currentTarget.value)}
      >
        <option value="all">All regions</option>
        <option value="north">North</option>
        <option value="south">South</option>
        <option value="west">West</option>
      </select>{" "}
      <label for="sales-from">From</label>{" "}
      <select
        id="sales-from"
        value={props.from}
        onChange={(event) => props.onFrom(event.currentTarget.value)}
      >
        <option value="2026-01">Jan 2026</option>
        <option value="2026-02">Feb 2026</option>
        <option value="2026-03">Mar 2026</option>
        <option value="2026-04">Apr 2026</option>
        <option value="2026-05">May 2026</option>
        <option value="2026-06">Jun 2026</option>
      </select>{" "}
      <label for="sales-to">To</label>{" "}
      <select
        id="sales-to"
        value={props.to}
        onChange={(event) => props.onTo(event.currentTarget.value)}
      >
        <option value="2026-01">Jan 2026</option>
        <option value="2026-02">Feb 2026</option>
        <option value="2026-03">Mar 2026</option>
        <option value="2026-04">Apr 2026</option>
        <option value="2026-05">May 2026</option>
        <option value="2026-06">Jun 2026</option>
      </select>
    </p>

    <Show when={props.backwards}>
      <p role="alert">The start month is after the end month</p>
    </Show>

    <Show when={props.loading}>
      <p>Loading sales…</p>
    </Show>

    <Show when={props.ready}>
      <div class="results">
        <p role="status" aria-label="Total sales">
          {props.total}
        </p>

        <table aria-label="Monthly sales">
          <thead>
            <tr>
              <th scope="col">Month</th>
              <For each={props.heads} by={(head) => head.key}>
                {(head) => <th scope="col">{Reactive.map(head, (now) => now.text)}</th>}
              </For>
            </tr>
          </thead>
          <tbody>
            <For each={props.rows} by={(row) => row.month}>
              {(row) => (
                <tr>
                  <th scope="row">{Reactive.map(row, (now) => now.label)}</th>
                  <For each={cellsOf(row)} by={(cell) => cell.key}>
                    {(cell) => <td>{Reactive.map(cell, (now) => now.text)}</td>}
                  </For>
                </tr>
              )}
            </For>
          </tbody>
        </table>

        <svg class="bars" role="group" aria-label="Monthly totals" viewBox="0 0 360 240">
          <For each={props.bars} by={(bar) => bar.month}>
            {(bar, month) => (
              <g>
                <rect
                  role="img"
                  tabindex={0}
                  aria-label={Reactive.map(bar, (now) => now.label)}
                  x={Reactive.map(bar, (now) => now.x)}
                  y={Reactive.map(bar, (now) => now.y)}
                  width={Reactive.map(bar, (now) => now.width)}
                  height={Reactive.map(bar, (now) => now.height)}
                  fill="#4f7cac"
                  onPointerenter={UiState.set(props.active, month)}
                  onPointerleave={UiState.set(props.active, "")}
                  onFocus={UiState.set(props.active, month)}
                  onBlur={UiState.set(props.active, "")}
                />
                <Show when={Reactive.map(props.active, (now) => now === month)}>
                  <text
                    role="tooltip"
                    x={Reactive.map(bar, (now) => now.x)}
                    y={Reactive.map(bar, (now) => now.tipY)}
                  >
                    {Reactive.map(bar, (now) => now.label)}
                  </text>
                </Show>
              </g>
            )}
          </For>
        </svg>

        <svg class="lines" role="img" aria-label={props.lineLabel} viewBox="0 0 360 240">
          <For each={props.lines} by={(line) => line.region}>
            {(line) => (
              <polyline
                fill="none"
                stroke={Reactive.map(line, (now) => now.stroke)}
                points={Reactive.map(line, (now) => now.points)}
              />
            )}
          </For>
        </svg>
      </div>
    </Show>
  </div>
))

export const MissingView = View.make("MissingView", {}, () => <p>Page not found</p>)

const withPage = () =>
  Effect.map(
    Router.outlet({
      routes: [Router.live(salesRoute, SalesPage)],
      otherwise: MissingView,
    }),
    (page) => ({ page }),
  )

export const Root = compose(withPage)((props) => <main class="app">{props.page}</main>)
