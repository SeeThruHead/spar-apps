import { Context, Effect, Layer, Ref, Schema } from "effect"

export class ServiceUnavailable extends Schema.TaggedError<
  ServiceUnavailable,
  { readonly brand: unique symbol }
>()("ServiceUnavailable", {}) {
  override get message() {
    return "Service unavailable"
  }
}

export const Record = Schema.Struct({
  city: Schema.String,
  temperatureC: Schema.Finite,
  conditions: Schema.String,
  windKmh: Schema.Finite,
})

export type Record = typeof Record.Type

export const records: ReadonlyArray<Record> = [
  { city: "Oslo", temperatureC: 4, conditions: "Cloudy", windKmh: 18 },
  { city: "Lisbon", temperatureC: 19, conditions: "Sunny", windKmh: 9 },
  { city: "Tokyo", temperatureC: 12, conditions: "Rain", windKmh: 14 },
]

export class Weather extends Context.Service<
  Weather,
  {
    readonly getWeather: (city: string) => Effect.Effect<Record, ServiceUnavailable>
  }
>()("weather/Weather") {
  static readonly layer = Layer.effect(
    Weather,
    Effect.gen(function* () {
      const calls = yield* Ref.make(0)

      const getWeather = Effect.fn("Weather.getWeather")(function* (city: string) {
        const call = yield* Ref.updateAndGet(calls, (count) => count + 1)

        yield* Effect.sleep("300 millis")

        if (call % 3 === 0) return yield* new ServiceUnavailable()

        const found = records.find((record) => record.city === city)

        return yield* Effect.mapError(Effect.fromNullishOr(found), () => new ServiceUnavailable())
      })

      return Weather.of({ getWeather })
    }),
  )
}
