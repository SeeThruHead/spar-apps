import "./styles.css"
import { Layer } from "effect"
import { SecureRandom } from "effect/crypto"
import { Router } from "spar"
import { queries } from "./Queries.ts"
import { HandbookLive } from "./server/Handbook.ts"
import { Shell } from "./Shell.ts"

export const Root = Shell

export const layer = queries.pipe(
  Layer.provideMerge(Layer.mergeAll(HandbookLive, Router.Router.layerBrowser)),
  Layer.provide(SecureRandom.layerWebCrypto),
)
