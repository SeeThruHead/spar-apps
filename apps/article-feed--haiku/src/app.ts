import "./styles.css"
import { Layer } from "effect"
import { SecureRandom } from "effect/crypto"
import { ArticlesQuery, AuthorQuery } from "./Articles.ts"
import { Server } from "./server/Server.ts"

export { Root } from "./Feed.tsx"

export const layer = Layer.mergeAll(ArticlesQuery.live, AuthorQuery.live).pipe(
  Layer.provideMerge(Server.layer),
  Layer.provide(SecureRandom.layerWebCrypto),
)
