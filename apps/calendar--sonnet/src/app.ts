import "@spar/ui/styles.css"
import "./styles.css"
import { Layer } from "effect"
import { Router } from "spar"
import { AddedStore } from "./AddedStore.ts"
import { MonthQuery } from "./MonthQuery.ts"
import { Shell } from "./Pages.ts"
import { Server } from "./server/Server.ts"

export const Root = Shell

export const layer = Layer.mergeAll(MonthQuery.live, AddedStore.layer()).pipe(
  Layer.provideMerge(Layer.mergeAll(Server.layer, Router.Router.layerBrowser)),
)
