import { Effect, Option } from "effect"
import {
  For,
  Props,
  Reactive,
  Router,
  Show,
  compose,
  withEffectProps,
  withHandlers,
  withProps,
  withQuery,
  withStore,
} from "spar"
import { Report } from "./Report.tsx"
import { SalesQuery } from "./SalesQuery.ts"
import { salesRoute } from "./routes.ts"
import {
  MONTH_CHOICES,
  Params,
  REGION_CHOICES,
  describe,
  monthLabel,
  normalize,
  regionChoiceLabel,
} from "./sales.ts"
import type { Entry, Filter } from "./sales.ts"

const asked = (filter: Filter): Option.Option<Filter> =>
  filter.from > filter.to ? Option.none() : Option.some(filter)

const withView = Effect.fnUntraced(function* (props: {
  readonly filter: Reactive.Reactive<Filter>
  readonly entries: Reactive.Reactive<ReadonlyArray<Entry> | null | undefined>
}) {
  const both = yield* Reactive.zip(props.filter, props.entries)

  return {
    shown: Reactive.map(
      both,
      ([filter, entries]: readonly [Filter, ReadonlyArray<Entry> | null | undefined]) =>
        describe(filter, entries),
    ),
  }
})

export const SalesPage = compose(
  withProps({ params: Props.Reactive(Params) }),
  withHandlers((props) => ({
    filter: Reactive.map(props.params, normalize),
  })),
  withQuery("sales", SalesQuery, (props) => Reactive.map(props.filter, asked)),
  withStore(Router.Router, (router) => ({
    go: (params: Params) => router.go(salesRoute, params),
  })),
  withHandlers((props) => ({
    entries: props.sales.value,
  })),
  withEffectProps(withView),
  withHandlers((props) => ({
    model: Reactive.map(props.shown, (shown) => shown.model),
    loading: Reactive.map(props.shown, (shown) => shown.kind === "loading"),
    backwards: Reactive.map(props.shown, (shown) => shown.kind === "backwards"),
    ready: Reactive.map(props.shown, (shown) => shown.kind === "ready"),
    onRegion: (value: string) =>
      Effect.flatMap(props.filter.get, (filter) =>
        props.go({ region: value, from: filter.from, to: filter.to }),
      ),
    onFrom: (value: string) =>
      Effect.flatMap(props.filter.get, (filter) =>
        props.go({ region: filter.region, from: value, to: filter.to }),
      ),
    onTo: (value: string) =>
      Effect.flatMap(props.filter.get, (filter) =>
        props.go({ region: filter.region, from: filter.from, to: value }),
      ),
  })),
)((props) => (
  <section class="sales">
    <h1>Sales</h1>
    <div class="controls">
      <label class="control">
        <span aria-hidden="true">Region</span>
        <select aria-label="Region" onChange={(event) => props.onRegion(event.currentTarget.value)}>
          <For each={REGION_CHOICES} by={(choice) => choice}>
            {(_choice, key) => (
              <option
                value={key}
                selected={Reactive.map(props.filter, (filter) => filter.region === key)}
              >
                {regionChoiceLabel(key)}
              </option>
            )}
          </For>
        </select>
      </label>
      <label class="control">
        <span aria-hidden="true">From</span>
        <select aria-label="From" onChange={(event) => props.onFrom(event.currentTarget.value)}>
          <For each={MONTH_CHOICES} by={(choice) => choice}>
            {(_choice, key) => (
              <option
                value={key}
                selected={Reactive.map(props.filter, (filter) => filter.from === key)}
              >
                {monthLabel(key)}
              </option>
            )}
          </For>
        </select>
      </label>
      <label class="control">
        <span aria-hidden="true">To</span>
        <select aria-label="To" onChange={(event) => props.onTo(event.currentTarget.value)}>
          <For each={MONTH_CHOICES} by={(choice) => choice}>
            {(_choice, key) => (
              <option value={key} selected={Reactive.map(props.filter, (filter) => filter.to === key)}>
                {monthLabel(key)}
              </option>
            )}
          </For>
        </select>
      </label>
    </div>
    <Show when={props.loading}>
      <p>Loading sales…</p>
    </Show>
    <Show when={props.backwards}>
      <p role="alert">The start month is after the end month</p>
    </Show>
    <Show when={props.ready}>
      <Report model={props.model} />
    </Show>
  </section>
))
