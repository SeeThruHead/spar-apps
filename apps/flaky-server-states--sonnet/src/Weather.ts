import { Effect, Schema } from "effect"
import { Query, Reactive, View } from "spar"
import { ServiceUnavailable, Weather } from "./api.ts"
import { Server } from "./server/Server.ts"
import { CityView, PageView } from "./WeatherView.tsx"

export class WeatherQuery extends Query.Tag<WeatherQuery>()("weather/Weather", {
  input: Schema.String,
  success: Weather,
  failure: ServiceUnavailable,
  load: (city: string) => Effect.flatMap(Effect.service(Server), (server) => server.getWeather(city)),
  staleAfter: "1 hour",
}) {}

const City = View.taking(
  { name: Schema.String },
  Effect.fnUntraced(function* ({ name }) {
    const weather = yield* WeatherQuery.ask(name)

    return {
      name,
      status: Reactive.map(weather.status, (now) =>
        now === "loading" || now === "waiting" ? "Loading…" : "",
      ),
      temperature: Reactive.map(weather.value, (found) =>
        found === null ? "" : `${found.temperatureC} °C`,
      ),
      conditions: Reactive.map(weather.value, (found) => (found === null ? "" : found.conditions)),
      wind: Reactive.map(weather.value, (found) =>
        found === null ? "" : `Wind ${found.windKmh} km/h`,
      ),
      problem: Reactive.map(weather.error, (failure) => (failure === null ? "" : failure.message)),
    }
  }),
)(CityView)

export const Page = View.connect(
  Effect.fnUntraced(function* () {
    return {
      oslo: yield* View.child(City, { name: "Oslo" }),
      lisbon: yield* View.child(City, { name: "Lisbon" }),
      tokyo: yield* View.child(City, { name: "Tokyo" }),
    }
  }),
)(PageView)
