import { Context, Effect, Layer, Ref } from "effect"
import { ServiceUnavailable, records } from "../api.ts"
import type { Weather } from "../api.ts"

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

        yield* Effect.annotateCurrentSpan({ "weather.city": city, "weather.call": call })
        yield* Effect.sleep("300 millis")

        if (call % 3 === 0) return yield* new ServiceUnavailable()

        return yield* Effect.orDie(Effect.fromNullishOr(records.find((row) => row.city === city)))
      })

      return Server.of({ getWeather })
    }),
  )
}
