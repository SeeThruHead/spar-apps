import { Context, Effect, Layer, Ref } from "effect"

export type StoreDetails = {
  readonly id: number
  readonly name: string
  readonly address: string
  readonly hours: string
  readonly phone: string
  readonly served: number
}

const records: ReadonlyArray<Omit<StoreDetails, "served">> = [
  {
    id: 1,
    name: "Harbour Street",
    address: "12 Harbour Street, Portview",
    hours: "08:00-20:00",
    phone: "555-0101",
  },
  {
    id: 2,
    name: "Mill Lane",
    address: "4 Mill Lane, Oakford",
    hours: "09:00-18:00",
    phone: "555-0102",
  },
  {
    id: 3,
    name: "Station Road",
    address: "87 Station Road, Ashby",
    hours: "07:00-22:00",
    phone: "555-0103",
  },
  {
    id: 4,
    name: "Market Square",
    address: "1 Market Square, Ellmere",
    hours: "10:00-17:00",
    phone: "555-0104",
  },
]

export class StoreServer extends Context.Service<
  StoreServer,
  {
    readonly getStore: (id: number) => Effect.Effect<StoreDetails>
  }
>()("finder/StoreServer") {
  static readonly layer = Layer.effect(
    StoreServer,
    Effect.gen(function* () {
      const calls = yield* Ref.make(0)

      const getStore = Effect.fn("StoreServer.getStore")(function* (id: number) {
        const served = yield* Ref.updateAndGet(calls, (count) => count + 1)

        yield* Effect.sleep("300 millis")

        const record = yield* Effect.orDie(
          Effect.fromNullishOr(records.find((item) => item.id === id)),
        )

        return { ...record, served }
      })

      return StoreServer.of({ getStore })
    }),
  )
}
