import { Effect, Layer } from "effect"
import { View } from "spar"
import { PageView } from "./CityView.tsx"
import { City, WeatherQuery } from "./Weather.ts"
import { WeatherServer } from "./server/WeatherServer.ts"

export const Root = View.connect(
  Effect.fnUntraced(function* () {
    return {
      oslo: yield* View.child(City, { city: "Oslo" }),
      lisbon: yield* View.child(City, { city: "Lisbon" }),
      tokyo: yield* View.child(City, { city: "Tokyo" }),
    }
  }),
)(PageView)

export const layer = Layer.provide(WeatherQuery.live, WeatherServer.layer)
