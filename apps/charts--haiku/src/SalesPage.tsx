import { Effect, Option, Schema } from "effect"
import {
  For,
  Props,
  Reactive,
  Router,
  Show,
  UiState,
  compose,
  withKey,
  withProps,
  withQuery,
  withUiState,
} from "spar"
import {
  MONTHS,
  REGIONS,
  barsOf,
  filterOf,
  isShown,
  lineLabel,
  monthLabel,
  monthOf,
  pathOf,
  regionLabel,
  regionOf,
  rowsOf,
} from "./domain.ts"
import type { Entry, Filter, TableRow } from "./domain.ts"
import { SalesParams, salesRoute } from "./routes.ts"
import type { Params } from "./routes.ts"
import { SalesQuery } from "./SalesQuery.ts"

const withFilter = (props: { readonly params: Reactive.Reactive<Params> }) => {
  const filter = Reactive.map(props.params, filterOf)

  return Effect.succeed({
    filter,
    loadable: Reactive.map(filter, (now): Option.Option<Filter> =>
      now.from > now.to ? Option.none() : Option.some(now),
    ),
  })
}

const withControls = Effect.fnUntraced(function* (props: {
  readonly filter: Reactive.Reactive<Filter>
}) {
  const router = yield* Router.Router
  const move = (change: Partial<Filter>) =>
    Effect.flatMap(props.filter.get, (now) => router.go(salesRoute, { ...now, ...change }))

  return {
    onRegion: (value: string) => move({ region: regionOf(value) }),
    onFrom: (value: string) => move({ from: monthOf(value, "2026-01") }),
    onTo: (value: string) => move({ to: monthOf(value, "2026-06") }),
  }
})

const withTable = (props: {
  readonly filter: Reactive.Reactive<Filter>
  readonly sales: { readonly value: Reactive.Reactive<ReadonlyArray<Entry> | null> }
}) =>
  Effect.map(Reactive.zip(props.filter, props.sales.value), (pair) => {
    const rows = Reactive.map(
      pair,
      ([now, entries]): ReadonlyArray<TableRow> => (entries === null ? [] : rowsOf(now, entries)),
    )

    return {
      backwards: Reactive.map(props.filter, (now) => now.from > now.to),
      loading: Reactive.map(pair, ([now, entries]) => now.from <= now.to && entries === null),
      ready: Reactive.map(pair, ([now, entries]) => now.from <= now.to && entries !== null),
      rows,
      total: Reactive.map(rows, (list) => list.reduce((sum, row) => sum + row.total, 0)),
      lineName: Reactive.map(pair, ([now, entries]) =>
        entries === null ? "" : lineLabel(now, rowsOf(now, entries)),
      ),
      pathNorth: Reactive.map(rows, (list) => pathOf(list, "north")),
      pathSouth: Reactive.map(rows, (list) => pathOf(list, "south")),
      pathWest: Reactive.map(rows, (list) => pathOf(list, "west")),
      northShown: Reactive.map(props.filter, (now) => isShown(now.region, "north")),
      southShown: Reactive.map(props.filter, (now) => isShown(now.region, "south")),
      westShown: Reactive.map(props.filter, (now) => isShown(now.region, "west")),
    }
  })

const withChart = (props: {
  readonly rows: Reactive.Reactive<ReadonlyArray<TableRow>>
  readonly tip: Reactive.Reactive<number | null>
}) =>
  Effect.map(Reactive.zip(props.rows, props.tip), (pair) => ({
    bars: Reactive.map(props.rows, barsOf),
    tipShown: Reactive.map(props.tip, (now) => now !== null),
    tipText: Reactive.map(pair, ([list, now]): string =>
      now === null ? "" : (barsOf(list)[now]?.label ?? ""),
    ),
  }))

export const SalesPage = compose(
  withProps({ params: Props.Reactive(SalesParams) }),
  withFilter,
  withControls,
  withUiState("tip", Schema.NullOr(Schema.Finite), null),
  withKey("Escape", (props) => UiState.set(props.tip, null)),
  withQuery("sales", SalesQuery, (props) => props.loadable),
  withTable,
  withChart,
)((props) => (
  <section class="sales">
    <h1>Sales</h1>
    <div class="filters">
      <label>
        Region
        <select aria-label="Region" onChange={(event) => props.onRegion(event.currentTarget.value)}>
          <For each={REGIONS} by={(region) => region}>
            {(_region, value) => (
              <option value={value} selected={Reactive.map(props.filter, (now) => now.region === value)}>
                {regionLabel(value)}
              </option>
            )}
          </For>
        </select>
      </label>
      <label>
        From
        <select aria-label="From" onChange={(event) => props.onFrom(event.currentTarget.value)}>
          <For each={MONTHS} by={(month) => month}>
            {(_month, value) => (
              <option value={value} selected={Reactive.map(props.filter, (now) => now.from === value)}>
                {monthLabel(value)}
              </option>
            )}
          </For>
        </select>
      </label>
      <label>
        To
        <select aria-label="To" onChange={(event) => props.onTo(event.currentTarget.value)}>
          <For each={MONTHS} by={(month) => month}>
            {(_month, value) => (
              <option value={value} selected={Reactive.map(props.filter, (now) => now.to === value)}>
                {monthLabel(value)}
              </option>
            )}
          </For>
        </select>
      </label>
    </div>

    <Show when={props.backwards}>
      <p role="alert">The start month is after the end month</p>
    </Show>

    <Show when={props.loading}>
      <p>Loading sales…</p>
    </Show>

    <Show when={props.ready}>
      <p role="status" aria-label="Total sales">
        {props.total}
      </p>

      <table aria-label="Monthly sales">
        <thead>
          <tr>
            <th scope="col">Month</th>
            <Show when={props.northShown}>
              <th scope="col">North</th>
            </Show>
            <Show when={props.southShown}>
              <th scope="col">South</th>
            </Show>
            <Show when={props.westShown}>
              <th scope="col">West</th>
            </Show>
            <th scope="col">Total</th>
          </tr>
        </thead>
        <tbody>
          <For each={props.rows} by={(row) => row.month}>
            {(row) => (
              <tr>
                <td>{Reactive.map(row, (now) => now.label)}</td>
                <Show when={props.northShown}>
                  <td>{Reactive.map(row, (now) => now.north)}</td>
                </Show>
                <Show when={props.southShown}>
                  <td>{Reactive.map(row, (now) => now.south)}</td>
                </Show>
                <Show when={props.westShown}>
                  <td>{Reactive.map(row, (now) => now.west)}</td>
                </Show>
                <td>{Reactive.map(row, (now) => now.total)}</td>
              </tr>
            )}
          </For>
        </tbody>
      </table>

      <svg role="group" aria-label="Monthly totals" class="bars" viewBox="0 0 400 450">
        <For each={props.bars} by={(bar) => bar.key}>
          {(bar, key) => (
            <rect
              role="img"
              class="bar"
              tabindex={0}
              aria-label={Reactive.map(bar, (now) => now.label)}
              x={Reactive.map(bar, (now) => now.x)}
              y={Reactive.map(bar, (now) => now.y)}
              width={40}
              height={Reactive.map(bar, (now) => now.height)}
              onPointerenter={UiState.set(props.tip, Number(key))}
              onPointerleave={UiState.set(props.tip, null)}
              onFocus={UiState.set(props.tip, Number(key))}
              onBlur={UiState.set(props.tip, null)}
            />
          )}
        </For>
      </svg>

      <Show when={props.tipShown}>
        <div role="tooltip" class="tooltip">
          {props.tipText}
        </div>
      </Show>

      <svg role="img" aria-label={props.lineName} class="lines" viewBox="0 0 400 450">
        <Show when={props.northShown}>
          <path class="line north" d={props.pathNorth} />
        </Show>
        <Show when={props.southShown}>
          <path class="line south" d={props.pathSouth} />
        </Show>
        <Show when={props.westShown}>
          <path class="line west" d={props.pathWest} />
        </Show>
      </svg>
    </Show>
  </section>
))
