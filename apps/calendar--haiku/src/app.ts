import { Layer } from "effect"
import { Router } from "spar"
import "./styles.css"
import { CalendarStore, saveAfter } from "./CalendarStore.ts"
import { EventsQuery } from "./EventsQuery.ts"
import { Calendar } from "./server/Calendar.ts"

export { Root } from "./Root.tsx"

export const layer = Layer.mergeAll(
  CalendarStore.layer([saveAfter]),
  EventsQuery.live,
  Router.Router.layerBrowser,
).pipe(Layer.provide(Calendar.layer))
