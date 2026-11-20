import { Effect, Schema } from "effect"
import { Query, Reactive, Show, compose, withHandlers, withProps, withQuery } from "spar"
import { Record, ServiceUnavailable, Weather } from "./server/Weather.ts"

export class WeatherQuery extends Query.Tag<WeatherQuery>()("weather/Weather", {
  input: Schema.String,
  success: Record,
  failure: ServiceUnavailable,
  load: (city) => Effect.flatMap(Effect.service(Weather), (weather) => weather.getWeather(city)),
  staleAfter: "30 seconds",
}) {}

const temperature = (found: Record | null): string =>
  found === null ? "" : `${found.temperatureC} °C`

const conditions = (found: Record | null): string => (found === null ? "" : found.conditions)

const wind = (found: Record | null): string => (found === null ? "" : `Wind ${found.windKmh} km/h`)

export const CityWeather = compose(
  withProps({ city: Schema.String }),
  withQuery("weather", WeatherQuery, (props) => props.city),
  withHandlers((props) => ({
    loaded: Reactive.map(props.weather.status, (status: Query.Status) => status === "loaded"),
    failed: Reactive.map(props.weather.status, (status: Query.Status) => status === "failed"),
    temperature: Reactive.map(props.weather.value, temperature),
    conditions: Reactive.map(props.weather.value, conditions),
    wind: Reactive.map(props.weather.value, wind),
  })),
)((props) => (
  <section aria-label={props.city}>
    <h2>{props.city}</h2>
    <Show when={props.loaded}>
      <div>
        <p>{props.temperature}</p>
        <p>{props.conditions}</p>
        <p>{props.wind}</p>
      </div>
    </Show>
    <Show when={props.failed}>
      <p>Service unavailable</p>
    </Show>
  </section>
))
