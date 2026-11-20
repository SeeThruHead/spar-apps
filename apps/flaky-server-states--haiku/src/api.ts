import { Schema } from "effect"

export class WeatherUnavailable extends Schema.TaggedError<
  WeatherUnavailable,
  { readonly brand: unique symbol }
>()("WeatherUnavailable", {}) {
  override get message() {
    return "Service unavailable"
  }
}

export const WeatherRecord = Schema.Struct({
  city: Schema.String,
  temperatureC: Schema.Finite,
  conditions: Schema.String,
  windKmh: Schema.Finite,
})

export type WeatherRecord = typeof WeatherRecord.Type
