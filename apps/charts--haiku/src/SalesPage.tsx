import { Effect, Schema, pipe } from "effect"
import {
  For,
  Props,
  Reactive,
  Router,
  Show,
  UiState,
  View,
  compose,
  withHandlers,
  withKey,
  withProps,
  withQuery,
  withStore,
  withUiState,
} from "spar"
import type { Filter } from "./model.ts"
import { filterOf, isBackwards, modelOf, monthOf, rangeOf, regionOf } from "./model.ts"
import { FilterParams, salesRoute } from "./routes.ts"
import { SalesQuery, SalesUnavailable } from "./query.ts"

export const SalesFailed = View.make("SalesFailed", {}, () => (
  <p role="alert">The sales could not be loaded.</p>
))

const SalesPanel = compose(
  withProps({ params: Props.Reactive(FilterParams) }),
  withStore(Router.Router, (router) => ({
    navigate: (filter: Filter) => router.go(salesRoute, filter),
  })),
  withQuery("sales", SalesQuery, (props) =>
    Reactive.map(props.params, (now) => rangeOf(filterOf(now))),
  ),
  withUiState("active", Schema.String, ""),
  withHandlers((props) => {
    const model = Reactive.map(props.sales.value, (entries) => modelOf(entries ?? []))
    return {
      ready: Reactive.map(props.sales.value, (entries) => entries !== null),
      loading: Reactive.map(props.sales.status, (status) => status === "loading"),
      backwards: Reactive.map(props.params, (now) => isBackwards(filterOf(now))),
      region: Reactive.map(props.params, (now) => filterOf(now).region),
      from: Reactive.map(props.params, (now) => filterOf(now).from),
      to: Reactive.map(props.params, (now) => filterOf(now).to),
      rows: Reactive.map(model, (now) => now.rows),
      bars: Reactive.map(model, (now) => now.bars),
      lines: Reactive.map(model, (now) => now.lines),
      lineName: Reactive.map(model, (now) => now.lineName),
      total: Reactive.map(model, (now) => now.total),
      showNorth: Reactive.map(model, (now) => now.regions.includes("north")),
      showSouth: Reactive.map(model, (now) => now.regions.includes("south")),
      showWest: Reactive.map(model, (now) => now.regions.includes("west")),
      onRegion: (value: string) =>
        Effect.flatMap(props.params.get, (now) =>
          props.navigate({ ...filterOf(now), region: regionOf(value) }),
        ),
      onFrom: (value: string) =>
        Effect.flatMap(props.params.get, (now) =>
          props.navigate({ ...filterOf(now), from: monthOf(value, "2026-01") }),
        ),
      onTo: (value: string) =>
        Effect.flatMap(props.params.get, (now) =>
          props.navigate({ ...filterOf(now), to: monthOf(value, "2026-06") }),
        ),
      onEnter: (month: string) => UiState.set(props.active, month),
      onLeave: UiState.set(props.active, ""),
    }
  }),
  withKey("Escape", (props) => UiState.set(props.active, "")),
)((props) => (
  <div class="sales">
    <div class="controls">
      <select
        aria-label="Region"
        value={props.region}
        onChange={(event) => props.onRegion(event.currentTarget.value)}
      >
        <option value="all">All regions</option>
        <option value="north">North</option>
        <option value="south">South</option>
        <option value="west">West</option>
      </select>
      <select
        aria-label="From"
        value={props.from}
        onChange={(event) => props.onFrom(event.currentTarget.value)}
      >
        <option value="2026-01">Jan 2026</option>
        <option value="2026-02">Feb 2026</option>
        <option value="2026-03">Mar 2026</option>
        <option value="2026-04">Apr 2026</option>
        <option value="2026-05">May 2026</option>
        <option value="2026-06">Jun 2026</option>
      </select>
      <select
        aria-label="To"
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
    </div>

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
              <th>Month</th>
              <Show when={props.showNorth}>
                <th>North</th>
              </Show>
              <Show when={props.showSouth}>
                <th>South</th>
              </Show>
              <Show when={props.showWest}>
                <th>West</th>
              </Show>
              <th>Total</th>
            </tr>
          </thead>
          <tbody>
            <For each={props.rows} by={(row) => row.month}>
              {(row) => (
                <tr>
                  <th scope="row">{Reactive.map(row, (now) => now.label)}</th>
                  <Show when={props.showNorth}>
                    <td>{Reactive.map(row, (now) => now.north)}</td>
                  </Show>
                  <Show when={props.showSouth}>
                    <td>{Reactive.map(row, (now) => now.south)}</td>
                  </Show>
                  <Show when={props.showWest}>
                    <td>{Reactive.map(row, (now) => now.west)}</td>
                  </Show>
                  <td>{Reactive.map(row, (now) => now.total)}</td>
                </tr>
              )}
            </For>
          </tbody>
        </table>

        <svg role="group" aria-label="Monthly totals" width="600" height="200" viewBox="0 0 600 200">
          <For each={props.bars} by={(bar) => bar.month}>
            {(bar, month) => (
              <g>
                <rect
                  role="img"
                  aria-label={Reactive.map(bar, (now) => now.name)}
                  tabindex={0}
                  x={Reactive.map(bar, (now) => now.x)}
                  y={Reactive.map(bar, (now) => now.y)}
                  width={Reactive.map(bar, (now) => now.width)}
                  height={Reactive.map(bar, (now) => now.height)}
                  onPointerenter={props.onEnter(month)}
                  onPointerleave={props.onLeave}
                  onFocus={props.onEnter(month)}
                  onBlur={props.onLeave}
                />
                <Show when={Reactive.map(props.active, (now) => now === month)}>
                  <text
                    role="tooltip"
                    x={Reactive.map(bar, (now) => now.x)}
                    y={Reactive.map(bar, (now) => Math.max(12, now.y - 6))}
                  >
                    {Reactive.map(bar, (now) => now.name)}
                  </text>
                </Show>
              </g>
            )}
          </For>
        </svg>

        <svg role="img" aria-label={props.lineName} width="600" height="200" viewBox="0 0 600 200">
          <For each={props.lines} by={(line) => line.region}>
            {(line) => (
              <polyline
                fill="none"
                stroke="currentColor"
                points={Reactive.map(line, (now) => now.points)}
              />
            )}
          </For>
        </svg>
      </div>
    </Show>
  </div>
))

export const SalesPage = pipe(SalesPanel, View.recover(SalesUnavailable, SalesFailed))
