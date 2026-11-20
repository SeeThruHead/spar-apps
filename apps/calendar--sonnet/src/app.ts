import "./styles.css"
import { Layer } from "effect"
import { Router } from "spar"
import { CalendarStore, addsEvent, loadsMonth } from "./CalendarStore.ts"
import { Server } from "./server/Server.ts"
import { Shell } from "./Shell.tsx"

export const Root = Shell

export const layer = CalendarStore.layer([loadsMonth, addsEvent]).pipe(
  Layer.provideMerge(Layer.mergeAll(Server.layer, Router.Router.layerBrowser)),
)
