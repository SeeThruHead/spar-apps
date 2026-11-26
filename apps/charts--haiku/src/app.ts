import { Layer } from "effect"
import { SecureRandom } from "effect/crypto"
import { Router } from "spar"
import "./styles.css"
import { SalesQuery } from "./SalesQuery.ts"
import { SalesServer } from "./server/sales.ts"
import { Root as Page } from "./Sales.tsx"

export const Root = Page

export const layer = Layer.mergeAll(SalesQuery.live, Router.Router.layerBrowser).pipe(
  Layer.provide(SalesServer.layer),
  Layer.provide(SecureRandom.layerWebCrypto),
)
