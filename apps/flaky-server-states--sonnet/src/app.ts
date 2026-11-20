import "./styles.css"
import { Layer } from "effect"
import { SecureRandom } from "effect/crypto"
import { Page } from "./Page.tsx"
import { WeatherQuery } from "./CityWeather.tsx"
import { Weather } from "./server/Weather.ts"

export const Root = Page

export const layer = WeatherQuery.live.pipe(
  Layer.provide(Weather.layer),
  Layer.provide(SecureRandom.layerWebCrypto),
)
