import { Effect, Option, Schema, pipe } from "effect"
import { Form, Props, Query, Reactive, View } from "spar"
import type { Answer, Placed } from "./atlas.ts"
import { AlertView, LocatorView, NearbyView, ShopLineView } from "./LocatorView.tsx"
import { GeocodeQuery, SearchStore } from "./Search.ts"
import { nearby } from "./shops.ts"
import type { Listed } from "./shops.ts"

const AlertBox = View.taking({ message: Props.Reactive(Schema.String) }, (outer) =>
  Effect.succeed(outer),
)(AlertView)

const NearbyBox = View.taking({ rows: Props.Element }, (outer) => Effect.succeed(outer))(NearbyView)

const Draft = Schema.Struct({ address: Schema.String })

type Reading = {
  readonly status: string
  readonly busy: boolean
  readonly alert: string | null
  readonly shops: ReadonlyArray<Listed>
}

const idle: Reading = {
  status: "Enter an address to find stores.",
  busy: false,
  alert: null,
  shops: [],
}

const countOf = (count: number): string => (count === 1 ? "1 store" : `${count} stores`)

const placed = (answer: Placed): Reading => {
  const shops = nearby(answer)

  return {
    status:
      shops.length === 0
        ? `No stores within 10 km of ${answer.label}`
        : `${countOf(shops.length)} within 10 km of ${answer.label}`,
    busy: false,
    alert: null,
    shops,
  }
}

const readingOf = (status: Query.Status, answer: Answer | null): Reading =>
  status === "loading"
    ? { ...idle, status: "Searching...", busy: true }
    : status !== "loaded" || answer === null
      ? idle
      : answer.status === "ok"
        ? placed(answer)
        : answer.status === "no-match"
          ? { ...idle, alert: "No place found for that address" }
          : { ...idle, alert: "The maps service refused the request" }

export const Locator = View.connect(
  Effect.fnUntraced(function* () {
    const store = yield* SearchStore
    const form = yield* Form.make(Draft, { address: "" })
    const geocode = yield* GeocodeQuery.ask(
      Reactive.map(store.select.request, (now) => Option.fromNullishOr(now)),
    )
    const answering = yield* Reactive.zip(geocode.status, geocode.value)
    const reading = Reactive.map(answering, ([status, answer]) => readingOf(status, answer))
    const alerting = yield* Reactive.zip(store.select.problem, reading)
    const alertText = Reactive.map(alerting, ([problem, now]) => problem ?? now.alert)
    const rows = yield* pipe(
      Reactive.map(reading, (now) => now.shops),
      Reactive.mapBy(
        (shop: Listed) => shop.key,
        ShopLineView,
        (shop) => ({ text: Reactive.map(shop, (now) => now.text) }),
      ),
    )

    return {
      field: form.field("address"),
      busy: Reactive.map(reading, (now) => now.busy),
      onSubmit: form.submit(({ address }) => store.commands.searched({ address })),
      status: Reactive.map(reading, (now) => now.status),
      alert: yield* pipe(
        Reactive.map(alertText, (now) => now !== null),
        Reactive.when(AlertBox, { message: Reactive.map(alertText, (now) => now ?? "") }),
      ),
      nearby: yield* pipe(
        Reactive.map(reading, (now) => now.shops.length > 0),
        Reactive.when(NearbyBox, { rows }),
      ),
    }
  }),
)(LocatorView)
