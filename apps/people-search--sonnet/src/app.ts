import "./styles.css"
import { Layer } from "effect"
import { SecureRandom } from "effect/crypto"
import { Search, SearchQuery } from "./Search.ts"
import { ServerLive } from "./server/Server.ts"

export const Root = Search

export const layer = Layer.provide(
  SearchQuery.live,
  Layer.merge(ServerLive, SecureRandom.layerWebCrypto),
)
