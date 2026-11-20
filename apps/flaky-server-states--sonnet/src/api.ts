import { Schema } from "effect"

export class ServiceUnavailable extends Schema.TaggedError<
  ServiceUnavailable,
  { readonly brand: unique symbol }
>()("ServiceUnavailable", {}) {
  override get message() {
    return "Service unavailable"
  }
}

export const Weather = Schema.Struct({
  city: Schema.String,
  temperatureC: Schema.Finite,
  conditions: Schema.String,
  windKmh: Schema.Finite,
})

export type Weather = typeof Weather.Type

export const records: ReadonlyArray<Weather> = [
  { city: "Oslo", temperatureC: 4, conditions: "Cloudy", windKmh: 18 },
  { city: "Lisbon", temperatureC: 19, conditions: "Sunny", windKmh: 9 },
  { city: "Tokyo", temperatureC: 12, conditions: "Rain", windKmh: 14 },
]
