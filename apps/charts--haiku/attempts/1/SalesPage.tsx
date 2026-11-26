import { Effect, Option, Schema } from "effect"
import { AsyncResult } from "effect/reactivity"
import {
  For,
  Props,
  Reactive,
  Router,
  Show,
  UiState,
  compose,
  withEffectProps,
  withHandlers,
  withKey,
  withProps,
  withQuery,
  withStore,
} from "spar"
import { FilterParams, salesRoute } from "./routes.ts"
import { SalesQuery } from "./SalesQuery.ts"
import { modelOf } from "./model.ts"
import { type Filter, filterOf, inputOf } from "./sales.ts"

export const SalesPage = compose(
  withProps({ params: Props.Reactive(FilterParams) }),
  withQuery("sales", SalesQuery, (props) =>
    Reactive.map(props.params, (now) => inputOf(filterOf(now))),
  ),
  withEffectProps(
    Effect.fnUntraced(function* (props) {
      const tip = yield* UiState.make("tip", Schema.String, "")
      const answer = Reactive.map(props.sales.result, (result) =>
        result.waiting ? Option.none() : AsyncResult.value(result),
      )
      const pair = yield* Reactive.zip(props.params, answer)
      const model = Reactive.map(pair, ([now, found]) => modelOf(filterOf(now), found))
      const current = yield* Reactive.zip(tip, model)

      return {
        tip,
        model,
        rows: Reactive.map(model, (now) => now.rows),
        bars: Reactive.map(model, (now) => now.bars),
        tipText: Reactive.map(
          current,
          ([month, now]) => now.bars.find((bar) => bar.key === month)?.name ?? "",
        ),
      }
    }),
  ),
  withKey("Escape", (props) => UiState.set(props.tip, "")),
  withStore(Router.Router, (router) => ({
    go: (filter: Filter) => router.go(salesRoute, filter),
  })),
  withHandlers((props) => ({
    region: Reactive.map(props.params, (now) => filterOf(now).region),
    from: Reactive.map(props.params, (now) => filterOf(now).from),
    to: Reactive.map(props.params, (now) => filterOf(now).to),
    onRegion: (region: string) =>
      Effect.gen(function* () {
        const now = yield* props.params.get
        return props.go({ ...filterOf(now), region })
      }),
    onFrom: (from: string) =>
      Effect.gen(function* () {
        const now = yield* props.params.get
        return props.go({ ...filterOf(now), from })
      }),
    onTo: (to: string) =>
      Effect.gen(function* () {
        const now = yield* props.params.get
        return props.go({ ...filterOf(now), to })
      }),
    onShow: (month: string) => UiState.set(props.tip, month),
    onHide: UiState.set(props.tip, ""),
  })),
)((props) => (
  <section class="sales">
    <h1>Sales</h1>
    <div class="filters">
      <label for="sales-region">Region</label>
      <select
        id="sales-region"
        value={props.region}
        onChange={(event) => props.onRegion(event.currentTarget.value)}
      >
        <option value="all">All regions</option>
        <option value="north">North</option>
        <option value="south">South</option>
        <option value="west">West</option>
      </select>
      <label for="sales-from">From</label>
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
      </select>
      <label for="sales-to">To</label>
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
    </div>
    <Show when={Reactive.map(props.model, (now) => now.backwards)}>
      <p role="alert">The start month is after the end month</p>
    </Show>
    <Show when={Reactive.map(props.model, (now) => now.loading)}>
      <p>Loading sales…</p>
    </Show>
    <Show when={Reactive.map(props.model, (now) => now.ready)}>
      <div class="results">
        <p>
          <output role="status" aria-label="Total sales">
            {Reactive.map(props.model, (now) => String(now.total))}
          </output>
        </p>
        <table aria-label="Monthly sales">
          <thead>
            <tr>
              <th scope="col">Month</th>
              <Show when={Reactive.map(props.model, (now) => now.lines.north.shown)}>
                <th scope="col">North</th>
              </Show>
              <Show when={Reactive.map(props.model, (now) => now.lines.south.shown)}>
                <th scope="col">South</th>
              </Show>
              <Show when={Reactive.map(props.model, (now) => now.lines.west.shown)}>
                <th scope="col">West</th>
              </Show>
              <th scope="col">Total</th>
            </tr>
          </thead>
          <tbody>
            <For each={props.rows} by={(row) => row.key}>
              {(row) => (
                <tr>
                  <th scope="row">{Reactive.map(row, (now) => now.label)}</th>
                  <Show when={Reactive.map(props.model, (now) => now.lines.north.shown)}>
                    <td>{Reactive.map(row, (now) => String(now.north))}</td>
                  </Show>
                  <Show when={Reactive.map(props.model, (now) => now.lines.south.shown)}>
                    <td>{Reactive.map(row, (now) => String(now.south))}</td>
                  </Show>
                  <Show when={Reactive.map(props.model, (now) => now.lines.west.shown)}>
                    <td>{Reactive.map(row, (now) => String(now.west))}</td>
                  </Show>
                  <td>{Reactive.map(row, (now) => String(now.total))}</td>
                </tr>
              )}
            </For>
          </tbody>
        </table>
        <svg role="group" aria-label="Monthly totals" class="chart" viewBox="0 0 400 200">
          <For each={props.bars} by={(bar) => bar.key}>
            {(bar, key) => (
              <rect
                role="img"
                tabIndex={0}
                class="bar"
                aria-label={Reactive.map(bar, (now) => now.name)}
                x={Reactive.map(bar, (now) => String(now.x))}
                y={Reactive.map(bar, (now) => String(now.y))}
                width={Reactive.map(bar, (now) => String(now.width))}
                height={Reactive.map(bar, (now) => String(now.height))}
                onPointerenter={props.onShow(key)}
                onPointerleave={props.onHide}
                onFocus={props.onShow(key)}
                onBlur={props.onHide}
              />
            )}
          </For>
        </svg>
        <Show when={Reactive.map(props.tipText, (text) => text !== "")}>
          <div role="tooltip" class="tooltip">
            {props.tipText}
          </div>
        </Show>
        <svg
          role="img"
          aria-label={Reactive.map(props.model, (now) => now.lineName)}
          class="chart"
          viewBox="0 0 400 200"
        >
          <Show when={Reactive.map(props.model, (now) => now.lines.north.shown)}>
            <polyline class="line north" points={Reactive.map(props.model, (now) => now.lines.north.points)} />
          </Show>
          <Show when={Reactive.map(props.model, (now) => now.lines.south.shown)}>
            <polyline class="line south" points={Reactive.map(props.model, (now) => now.lines.south.points)} />
          </Show>
          <Show when={Reactive.map(props.model, (now) => now.lines.west.shown)}>
            <polyline class="line west" points={Reactive.map(props.model, (now) => now.lines.west.points)} />
          </Show>
        </svg>
      </div>
    </Show>
  </section>
))
