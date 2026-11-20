import { Layer } from "effect"
import { Router } from "spar"
import "./styles.css"
import { EventStoreLive } from "./EventStore.ts"
import { MonthEvents } from "./MonthEvents.ts"
import { Root as CalendarRoot } from "./Root.ts"
import { CalendarServer } from "./server/CalendarServer.ts"

export const Root = CalendarRoot

export const layer = EventStoreLive.pipe(
  Layer.provideMerge(MonthEvents.live),
  Layer.provideMerge(Layer.mergeAll(CalendarServer.layer, Router.Router.layerBrowser)),
)
