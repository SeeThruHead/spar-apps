import "./styles.css"
import { Layer } from "effect"
import { SecureRandom } from "effect/crypto"
import { Search, SearchQuery } from "./Search.ts"
import { Server } from "./server/Server.ts"

export const Root = Search

export const layer = SearchQuery.live.pipe(
  Layer.provide(Server.layer),
  Layer.provide(SecureRandom.layerWebCrypto),
)
