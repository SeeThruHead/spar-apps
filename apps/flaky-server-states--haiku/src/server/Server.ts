import { Context, Effect, Layer, Ref } from "effect"
import { ServiceUnavailable } from "../api.ts"
import type { Weather } from "../api.ts"

const records: ReadonlyArray<Weather> = [
  { city: "Oslo", temperatureC: 4, conditions: "Cloudy", windKmh: 18 },
  { city: "Lisbon", temperatureC: 19, conditions: "Sunny", windKmh: 9 },
  { city: "Tokyo", temperatureC: 12, conditions: "Rain", windKmh: 14 },
]

export class Server extends Context.Service<
  Server,
  {
    readonly getWeather: (city: string) => Effect.Effect<Weather, ServiceUnavailable>
  }
>()("weather/Server") {
  static readonly layer = Layer.effect(
    Server,
    Effect.gen(function* () {
      const calls = yield* Ref.make(0)

      const getWeather = Effect.fn("Server.getWeather")(function* (city: string) {
        const call = yield* Ref.updateAndGet(calls, (count) => count + 1)

        yield* Effect.sleep("300 millis")

        if (call % 3 === 0) return yield* new ServiceUnavailable()

        return yield* Effect.mapError(
          Effect.fromNullishOr(records.find((record) => record.city === city)),
          () => new ServiceUnavailable(),
        )
      })

      return Server.of({ getWeather })
    }),
  )
}
