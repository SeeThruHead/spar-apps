import { Effect, Schema } from "effect"
import { Query, Reactive, View } from "spar"
import { WeatherRecord, WeatherUnavailable } from "./api.ts"
import { CityView } from "./CityView.tsx"
import { WeatherServer } from "./server/WeatherServer.ts"

export class WeatherQuery extends Query.Tag<WeatherQuery>()("weather/Weather", {
  input: Schema.String,
  success: WeatherRecord,
  failure: WeatherUnavailable,
  load: (city: string) =>
    Effect.flatMap(Effect.service(WeatherServer), (server) => server.getWeather(city)),
}) {}

export const City = View.taking(
  { city: Schema.String },
  Effect.fnUntraced(function* ({ city }) {
    const weather = yield* WeatherQuery.ask(city)

    return {
      city,
      temperature: Reactive.map(weather.value, (found) => (found ? `${found.temperatureC} °C` : "")),
      conditions: Reactive.map(weather.value, (found) => (found ? found.conditions : "")),
      wind: Reactive.map(weather.value, (found) => (found ? `Wind ${found.windKmh} km/h` : "")),
      problem: Reactive.map(weather.error, (failed) => failed?.message ?? ""),
    }
  }),
)(CityView)
