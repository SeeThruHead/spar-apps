import "./styles.css"
import { Layer } from "effect"
import { Router } from "spar"
import { MonthEvents } from "./MonthEvents.ts"
import { CalendarServer } from "./server/CalendarServer.ts"

export { Root } from "./Root.tsx"

export const layer = MonthEvents.live.pipe(
  Layer.provideMerge(Layer.mergeAll(CalendarServer.layer, Router.Router.layerBrowser)),
)
