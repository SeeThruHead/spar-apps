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
  temperatureC: Schema.Int,
  conditions: Schema.String,
  windKmh: Schema.Int,
})

export type Weather = typeof Weather.Type
