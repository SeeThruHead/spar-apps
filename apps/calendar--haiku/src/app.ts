import "./styles.css"
import { Layer } from "effect"
import { Router } from "spar"
import { CalendarStore, saveAfter } from "./CalendarStore.ts"
import { MonthEvents } from "./MonthEvents.ts"
import { CalendarServer } from "./server/Calendar.ts"

export { Root } from "./Shell.tsx"

export const layer = CalendarStore.layer([
  saveAfter,
  MonthEvents.patchedBy(
    CalendarStore.actions.saved,
    (event) => ({ year: Number(event.date.slice(0, 4)), month: Number(event.date.slice(5, 7)) }),
    (events, event) => [...events, event],
  ),
]).pipe(
  Layer.provideMerge(MonthEvents.live),
  Layer.provideMerge(Router.Router.layerBrowser),
  Layer.provideMerge(CalendarServer.layer),
)
