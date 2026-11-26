import { Layer } from "effect"
import { Router } from "spar"
import { MonthEvents } from "./MonthEvents.ts"
import { CalendarServer } from "./server/CalendarServer.ts"
import "./styles.css"

export { Root } from "./Root.tsx"

export const layer = MonthEvents.live.pipe(
  Layer.provideMerge(CalendarServer.layer),
  Layer.provideMerge(Router.Router.layerBrowser),
)
