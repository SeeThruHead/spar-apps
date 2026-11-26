import "./styles.css"
import { Layer } from "effect"
import { SecureRandom } from "effect/crypto"
import { Router } from "spar"
import { SalesQuery } from "./SalesQuery.ts"
import { SalesServer } from "./server/SalesServer.ts"

export { Root } from "./Root.tsx"

export const layer = Layer.mergeAll(
  Router.Router.layerBrowser,
  SalesQuery.live.pipe(Layer.provide(SalesServer.layer)),
).pipe(Layer.provide(SecureRandom.layerWebCrypto))
