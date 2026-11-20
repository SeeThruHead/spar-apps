import "@spar/ui/styles.css"
import "./styles.css"
import { Layer } from "effect"
import { Router } from "spar"
import { AddedStore, MonthQuery } from "./data.ts"
import { CalendarServer } from "./server/Server.ts"
import { Shell } from "./Shell.tsx"

export const Root = Shell

export const layer = Layer.mergeAll(
  MonthQuery.live,
  AddedStore.layer(),
  Router.Router.layerBrowser,
).pipe(Layer.provideMerge(CalendarServer.layer))
