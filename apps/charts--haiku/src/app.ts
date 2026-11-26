import "./styles.css"
import { Layer } from "effect"
import { SecureRandom } from "effect/crypto"
import { Router } from "spar"
import { SalesQuery } from "./Sales.ts"
import { SalesServer } from "./server/Sales.ts"

export { Root } from "./Root.tsx"

export const layer = Layer.mergeAll(
  SalesQuery.live.pipe(Layer.provide(SalesServer.layer)),
  Router.Router.layerBrowser,
).pipe(Layer.provide(SecureRandom.layerWebCrypto))
