import { Effect, Schema } from "effect"
import { AsyncResult } from "effect/reactivity"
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
  FilterParams,
  type Selection,
  choiceOf,
  entriesOf,
  inputOf,
  monthChoices,
  monthOf,
  regionChoices,
  selectionOf,
  viewOf,
} from "./model.ts"
import { salesRoute } from "./routes.ts"
import { SalesQuery } from "./SalesQuery.ts"
import type { Sale } from "./server/SalesServer.ts"

const withNavigation = (props: { readonly params: Reactive.Reactive<FilterParams> }) =>
  Effect.gen(function* () {
    const router = yield* Effect.service(Router.Router)
    const move = (change: (now: Selection) => Selection) =>
      Effect.flatMap(Effect.map(props.params.get, selectionOf), (now) =>
        router.go(salesRoute, change(now)),
      )

    return {
      onRegion: (region: string) => move((now) => ({ ...now, region: choiceOf(region) })),
      onFrom: (from: string) => move((now) => ({ ...now, from: monthOf(from, now.from) })),
      onTo: (to: string) => move((now) => ({ ...now, to: monthOf(to, now.to) })),
    }
  })

const withShown = (props: {
  readonly params: Reactive.Reactive<FilterParams>
  readonly tip: Reactive.Reactive<string>
  readonly sales: {
    readonly result: Reactive.Reactive<AsyncResult.AsyncResult<ReadonlyArray<Sale>, never>>
  }
}) =>
  Effect.gen(function* () {
    const selection = Reactive.map(props.params, selectionOf)
    const pair = yield* Reactive.zip(selection, props.sales.result)
    const model = Reactive.map(pair, ([now, result]) => viewOf(now, entriesOf(result)))
    const tipping = yield* Reactive.zip(props.tip, model)
    const tipText = Reactive.map(
      tipping,
      ([key, now]) => now.bars.find((bar) => bar.month === key)?.name ?? "",
    )

    return {
      region: Reactive.map(selection, (now) => now.region),
      from: Reactive.map(selection, (now) => now.from),
      to: Reactive.map(selection, (now) => now.to),
      backwards: Reactive.map(model, (now) => now.status === "backwards"),
      loading: Reactive.map(model, (now) => now.status === "loading"),
      ready: Reactive.map(model, (now) => now.status === "ready"),
      rows: Reactive.map(model, (now) => now.rows),
      bars: Reactive.map(model, (now) => now.bars),
      lines: Reactive.map(model, (now) => now.lines),
      total: Reactive.map(model, (now) => now.total),
      lineName: Reactive.map(model, (now) => now.lineName),
      northShown: Reactive.map(model, (now) => now.shown.includes("north")),
      southShown: Reactive.map(model, (now) => now.shown.includes("south")),
      westShown: Reactive.map(model, (now) => now.shown.includes("west")),
      tipText,
      tipShown: Reactive.map(tipText, (text) => text !== ""),
    }
  })

export const SalesPage = compose(
  withProps({ params: Props.Reactive(FilterParams) }),
  withQuery("sales", SalesQuery, (props) =>
    Reactive.map(props.params, (now) => inputOf(selectionOf(now))),
  ),
  withUiState("tip", Schema.String, ""),
  withKey("Escape", (props) => UiState.set(props.tip, "")),
  withNavigation,
  withShown,
)((props) => (
  <div class="sales">
    <h1>Sales</h1>
    <div class="filters">
      <p>
        <label for="sales-region">Region</label>{" "}
        <select id="sales-region" onChange={(event) => props.onRegion(event.currentTarget.value)}>
          <For each={regionChoices} by={(choice) => choice.value}>
            {(choice, value) => (
              <option value={value} selected={Reactive.map(props.region, (now) => now === value)}>
                {Reactive.map(choice, (now) => now.label)}
              </option>
            )}
          </For>
        </select>
      </p>
      <p>
        <label for="sales-from">From</label>{" "}
        <select id="sales-from" onChange={(event) => props.onFrom(event.currentTarget.value)}>
          <For each={monthChoices} by={(choice) => choice.value}>
            {(choice, value) => (
              <option value={value} selected={Reactive.map(props.from, (now) => now === value)}>
                {Reactive.map(choice, (now) => now.label)}
              </option>
            )}
          </For>
        </select>
      </p>
      <p>
        <label for="sales-to">To</label>{" "}
        <select id="sales-to" onChange={(event) => props.onTo(event.currentTarget.value)}>
          <For each={monthChoices} by={(choice) => choice.value}>
            {(choice, value) => (
              <option value={value} selected={Reactive.map(props.to, (now) => now === value)}>
                {Reactive.map(choice, (now) => now.label)}
              </option>
            )}
          </For>
        </select>
      </p>
    </div>
    <Show when={props.backwards}>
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
                <th scope="row">{Reactive.map(row, (now) => now.label)}</th>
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
      <p role="status" aria-label="Total sales">
        {props.total}
      </p>
      <div class="chart">
        <svg
          role="group"
          aria-label="Monthly totals"
          viewBox="0 0 360 220"
          width="360"
          height="220"
        >
          <For each={props.bars} by={(bar) => bar.month}>
            {(bar, month) => (
              <rect
                role="img"
                aria-label={Reactive.map(bar, (now) => now.name)}
                x={Reactive.map(bar, (now) => now.x)}
                y={Reactive.map(bar, (now) => now.y)}
                width="40"
                height={Reactive.map(bar, (now) => now.height)}
                tabindex={0}
                onPointerenter={UiState.set(props.tip, month)}
                onPointerleave={UiState.set(props.tip, "")}
                onFocus={UiState.set(props.tip, month)}
                onBlur={UiState.set(props.tip, "")}
              />
            )}
          </For>
        </svg>
        <Show when={props.tipShown}>
          <div role="tooltip">{props.tipText}</div>
        </Show>
      </div>
      <svg role="img" aria-label={props.lineName} viewBox="0 0 360 220" width="360" height="220">
        <For each={props.lines} by={(line) => line.region}>
          {(line) => (
            <polyline
              points={Reactive.map(line, (now) => now.points)}
              fill="none"
              stroke="currentColor"
            />
          )}
        </For>
      </svg>
      </div>
    </Show>
  </div>
))
