import "./styles.css"
import { Layer } from "effect"
import { SecureRandom } from "effect/crypto"
import { Search } from "./Search.ts"
import { SearchStore, searchesOnTyping } from "./SearchStore.ts"
import { Server } from "./server/Server.ts"

export const Root = Search

export const layer = Layer.provide(
  SearchStore.layer([searchesOnTyping]),
  Layer.merge(SecureRandom.layerWebCrypto, Server.layer),
)
