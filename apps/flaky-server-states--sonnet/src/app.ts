import { Layer } from "effect"
import { Server } from "./server/Server.ts"
import { Page, WeatherQuery } from "./Weather.ts"
import "./styles.css"

export const Root = Page

export const layer = WeatherQuery.live.pipe(Layer.provideMerge(Server.layer))
