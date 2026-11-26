import { Layer } from "effect"
import { SecureRandom } from "effect/crypto"
import { Router } from "spar"
import { CalendarQuery } from "./CalendarQuery.ts"
import { CalendarStore } from "./CalendarStore.ts"
import { CalendarServer } from "./server/CalendarServer.ts"
import "./styles.css"

export { Root } from "./Root.tsx"

export const layer = CalendarStore.layer.pipe(
  Layer.provideMerge(CalendarQuery.live),
  Layer.provideMerge(CalendarServer.layer),
  Layer.provideMerge(Router.Router.layerBrowser),
  Layer.provide(SecureRandom.layerWebCrypto),
)
