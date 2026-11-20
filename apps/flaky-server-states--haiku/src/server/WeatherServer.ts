import { Context, Effect, Layer, Ref } from "effect"
import { WeatherUnavailable } from "../api.ts"
import type { WeatherRecord } from "../api.ts"

const records: ReadonlyArray<WeatherRecord> = [
  { city: "Oslo", temperatureC: 4, conditions: "Cloudy", windKmh: 18 },
  { city: "Lisbon", temperatureC: 19, conditions: "Sunny", windKmh: 9 },
  { city: "Tokyo", temperatureC: 12, conditions: "Rain", windKmh: 14 },
]

export class WeatherServer extends Context.Service<
  WeatherServer,
  {
    readonly getWeather: (city: string) => Effect.Effect<WeatherRecord, WeatherUnavailable>
  }
>()("weather/WeatherServer") {
  static readonly layer = Layer.effect(
    WeatherServer,
    Effect.gen(function* () {
      const calls = yield* Ref.make(0)

      const getWeather = Effect.fn("WeatherServer.getWeather")(function* (city: string) {
        const call = yield* Ref.updateAndGet(calls, (count) => count + 1)

        yield* Effect.sleep("300 millis")

        if (call % 3 === 0) return yield* new WeatherUnavailable()

        return yield* Effect.mapError(
          Effect.fromNullishOr(records.find((record) => record.city === city)),
          () => new WeatherUnavailable(),
        )
      })

      return WeatherServer.of({ getWeather })
    }),
  )
}
