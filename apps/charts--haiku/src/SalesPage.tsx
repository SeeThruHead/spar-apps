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
import {
  type Choice,
  Filter,
  SalesQuery,
  addressOf,
  askOf,
  choiceOf,
  filterRoute,
  monthOf,
  regionOf,
  tipOf,
  viewOf,
} from "./Sales.ts"

export const Dashboard = compose(
  withProps({ params: Props.Reactive(Filter) }),
  withUiState("active", Schema.NullOr(Schema.String), null),
  withQuery("sales", SalesQuery, (props) =>
    Reactive.map(props.params, (now) => askOf(choiceOf(now))),
  ),
  withEffectProps(
    Effect.fnUntraced(function* (props) {
      const both = yield* Reactive.zip(props.params, props.sales.result)

      return {
        view: Reactive.map(both, ([params, result]) => viewOf(choiceOf(params), result)),
      }
    }),
  ),
  withEffectProps(
    Effect.fnUntraced(function* (props) {
      const router = yield* Effect.service(Router.Router)
      const change = (next: (now: Choice) => Choice) =>
        Effect.gen(function* () {
          const now = choiceOf(yield* props.params.get)
          yield* router.go(filterRoute, addressOf(next(now)))
        })

      return {
        onRegion: (value: string) => change((now) => ({ ...now, region: regionOf(value) })),
        onFrom: (value: string) => change((now) => ({ ...now, from: monthOf(value, now.from) })),
        onTo: (value: string) => change((now) => ({ ...now, to: monthOf(value, now.to) })),
      }
    }),
  ),
  withHandlers((props) => ({
    choice: Reactive.map(props.params, choiceOf),
    rows: Reactive.map(props.view, (now) => now.rows),
    bars: Reactive.map(props.view, (now) => now.bars),
    lines: Reactive.map(props.view, (now) => now.lines),
    onEnter: (month: string) => UiState.set(props.active, month),
    onLeave: UiState.set(props.active, null),
  })),
  withEffectProps(
    Effect.fnUntraced(function* (props) {
      const both = yield* Reactive.zip(props.active, props.view)

      return {
        tip: Reactive.map(both, ([month, now]) => tipOf(now, month)),
      }
    }),
  ),
  withKey("Escape", (props) => UiState.set(props.active, null)),
)((props) => (
  <div class="sales">
    <h1>Sales</h1>
    <div class="controls">
      <label for="sales-region">Region</label>
      <select id="sales-region" onChange={(event) => props.onRegion(event.currentTarget.value)}>
        <option value="all" selected={Reactive.map(props.choice, (now) => now.region === "all")}>
          All regions
        </option>
        <option value="north" selected={Reactive.map(props.choice, (now) => now.region === "north")}>
          North
        </option>
        <option value="south" selected={Reactive.map(props.choice, (now) => now.region === "south")}>
          South
        </option>
        <option value="west" selected={Reactive.map(props.choice, (now) => now.region === "west")}>
          West
        </option>
      </select>

      <label for="sales-from">From</label>
      <select id="sales-from" onChange={(event) => props.onFrom(event.currentTarget.value)}>
        <option value="2026-01" selected={Reactive.map(props.choice, (now) => now.from === "2026-01")}>
          Jan 2026
        </option>
        <option value="2026-02" selected={Reactive.map(props.choice, (now) => now.from === "2026-02")}>
          Feb 2026
        </option>
        <option value="2026-03" selected={Reactive.map(props.choice, (now) => now.from === "2026-03")}>
          Mar 2026
        </option>
        <option value="2026-04" selected={Reactive.map(props.choice, (now) => now.from === "2026-04")}>
          Apr 2026
        </option>
        <option value="2026-05" selected={Reactive.map(props.choice, (now) => now.from === "2026-05")}>
          May 2026
        </option>
        <option value="2026-06" selected={Reactive.map(props.choice, (now) => now.from === "2026-06")}>
          Jun 2026
        </option>
      </select>

      <label for="sales-to">To</label>
      <select id="sales-to" onChange={(event) => props.onTo(event.currentTarget.value)}>
        <option value="2026-01" selected={Reactive.map(props.choice, (now) => now.to === "2026-01")}>
          Jan 2026
        </option>
        <option value="2026-02" selected={Reactive.map(props.choice, (now) => now.to === "2026-02")}>
          Feb 2026
        </option>
        <option value="2026-03" selected={Reactive.map(props.choice, (now) => now.to === "2026-03")}>
          Mar 2026
        </option>
        <option value="2026-04" selected={Reactive.map(props.choice, (now) => now.to === "2026-04")}>
          Apr 2026
        </option>
        <option value="2026-05" selected={Reactive.map(props.choice, (now) => now.to === "2026-05")}>
          May 2026
        </option>
        <option value="2026-06" selected={Reactive.map(props.choice, (now) => now.to === "2026-06")}>
          Jun 2026
        </option>
      </select>
    </div>

    <Show when={Reactive.map(props.view, (now) => now.backwards)}>
      <p role="alert">The start month is after the end month</p>
    </Show>

    <Show when={Reactive.map(props.view, (now) => now.loading)}>
      <p>Loading sales…</p>
    </Show>

    <Show when={Reactive.map(props.view, (now) => now.ready)}>
      <div class="report">
        <p role="status" aria-label="Total sales">
          {Reactive.map(props.view, (now) => String(now.total))}
        </p>

        <table aria-label="Monthly sales">
          <thead>
            <tr>
              <th scope="col">Month</th>
              <Show when={Reactive.map(props.view, (now) => now.shown.includes("north"))}>
                <th scope="col">North</th>
              </Show>
              <Show when={Reactive.map(props.view, (now) => now.shown.includes("south"))}>
                <th scope="col">South</th>
              </Show>
              <Show when={Reactive.map(props.view, (now) => now.shown.includes("west"))}>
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
                  <Show when={Reactive.map(props.view, (now) => now.shown.includes("north"))}>
                    <td>{Reactive.map(row, (now) => String(now.north))}</td>
                  </Show>
                  <Show when={Reactive.map(props.view, (now) => now.shown.includes("south"))}>
                    <td>{Reactive.map(row, (now) => String(now.south))}</td>
                  </Show>
                  <Show when={Reactive.map(props.view, (now) => now.shown.includes("west"))}>
                    <td>{Reactive.map(row, (now) => String(now.west))}</td>
                  </Show>
                  <td>{Reactive.map(row, (now) => String(now.total))}</td>
                </tr>
              )}
            </For>
          </tbody>
        </table>

        <svg
          class="bars"
          role="group"
          aria-label="Monthly totals"
          viewBox="0 0 380 240"
          width="380"
          height="240"
        >
          <For each={props.bars} by={(bar) => bar.month}>
            {(bar, month) => (
              <rect
                role="img"
                tabindex={0}
                aria-label={Reactive.map(bar, (now) => `${now.label}: ${now.total}`)}
                x={Reactive.map(bar, (now) => String(now.x))}
                y={Reactive.map(bar, (now) => String(now.y))}
                width="40"
                height={Reactive.map(bar, (now) => String(now.height))}
                onPointerenter={props.onEnter(month)}
                onFocus={props.onEnter(month)}
                onPointerleave={props.onLeave}
                onBlur={props.onLeave}
              />
            )}
          </For>
        </svg>

        <Show when={Reactive.map(props.tip, (text) => text !== "")}>
          <p role="tooltip">{props.tip}</p>
        </Show>

        <svg
          class="lines"
          role="img"
          aria-label={Reactive.map(props.view, (now) => now.lineName)}
          viewBox="0 0 380 240"
          width="380"
          height="240"
        >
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

export const Missing = View.make("Missing", {}, () => <p>Page not found</p>)
