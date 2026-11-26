import "./styles.css"
import { Layer } from "effect"
import { SecureRandom } from "effect/crypto"
import { Router } from "spar"
import { SalesQuery } from "./SalesQuery.ts"
import { SalesServer } from "./server/SalesServer.ts"
import { Shell } from "./Shell.tsx"

export const Root = Shell

export const layer = Layer.merge(
  SalesQuery.live.pipe(
    Layer.provide(SalesServer.layer),
    Layer.provide(SecureRandom.layerWebCrypto),
  ),
  Router.Router.layerBrowser,
)
