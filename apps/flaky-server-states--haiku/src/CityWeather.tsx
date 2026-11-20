import { Schema } from "effect"
import { Reactive, Show, compose, withProps, withQuery } from "spar"
import { WeatherQuery } from "./WeatherQuery.ts"

export const CityWeather = compose(
  withProps({ city: Schema.String }),
  withQuery("weather", WeatherQuery, (props) => props.city),
)((props) => (
  <section role="region" aria-label={props.city}>
    <h2>{props.city}</h2>
    <Show when={Reactive.map(props.weather.value, (found) => found !== null)}>
      <div>
        <p>{Reactive.map(props.weather.value, (found) => `${found?.temperatureC ?? ""} °C`)}</p>
        <p>{Reactive.map(props.weather.value, (found) => found?.conditions ?? "")}</p>
        <p>{Reactive.map(props.weather.value, (found) => `Wind ${found?.windKmh ?? ""} km/h`)}</p>
      </div>
    </Show>
    <Show when={Reactive.map(props.weather.error, (problem) => problem !== null)}>
      <p role="alert">{Reactive.map(props.weather.error, (problem) => problem?.message ?? "")}</p>
    </Show>
  </section>
))
