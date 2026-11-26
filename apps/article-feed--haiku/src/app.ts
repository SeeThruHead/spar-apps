import { Layer } from "effect"
import { SecureRandom } from "effect/crypto"
import "./styles.css"
import { ArticlesQuery, AuthorQuery } from "./ArticleQueries.ts"
import { CallsStore } from "./CallsStore.ts"
import { FeedPage } from "./FeedPage.tsx"
import { ArticleServer } from "./server/ArticleServer.ts"

export const Root = FeedPage

export const layer = Layer.mergeAll(ArticlesQuery.live, AuthorQuery.live).pipe(
  Layer.provideMerge(CallsStore.layer),
  Layer.provide(ArticleServer.layer),
  Layer.provide(SecureRandom.layerWebCrypto),
)
