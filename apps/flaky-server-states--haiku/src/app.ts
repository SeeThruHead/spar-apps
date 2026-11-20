import { Layer } from "effect"
import "./styles.css"
import { Server } from "./server/Server.ts"
import { WeatherQuery } from "./WeatherQuery.ts"

export { Root } from "./Root.tsx"

export const layer = WeatherQuery.live.pipe(Layer.provide(Server.layer))
