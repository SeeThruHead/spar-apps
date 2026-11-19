import "./styles.css"
import { Layer } from "effect"
import { SecureRandom } from "effect/crypto"
import { ArticlesQuery, AuthorQuery, Feed } from "./Feed.ts"
import { Server } from "./server/Server.ts"

export const Root = Feed

export const layer = Layer.mergeAll(ArticlesQuery.live, AuthorQuery.live).pipe(
  Layer.provideMerge(Server.layer),
  Layer.provide(SecureRandom.layerWebCrypto),
)
