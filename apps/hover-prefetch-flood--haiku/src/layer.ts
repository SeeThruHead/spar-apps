import { Layer } from "effect"
import { CallsStore } from "./CallsStore.ts"
import { CardQuery } from "./CardQuery.ts"
import { CardServer } from "./server/CardServer.ts"

const services = Layer.mergeAll(CardServer.layer, CallsStore.layer())

export const layer = CardQuery.live.pipe(Layer.provideMerge(services))
