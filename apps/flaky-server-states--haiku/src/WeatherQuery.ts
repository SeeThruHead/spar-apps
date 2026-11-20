import { Effect, Schema } from "effect"
import { Query } from "spar"
import { ServiceUnavailable, Weather } from "./api.ts"
import { Server } from "./server/Server.ts"

export class WeatherQuery extends Query.Tag<WeatherQuery>()("weather/Weather", {
  input: Schema.String,
  success: Weather,
  failure: ServiceUnavailable,
  load: (city: string) =>
    Effect.flatMap(Effect.service(Server), (server) => server.getWeather(city)),
  staleAfter: "1 hour",
}) {}
