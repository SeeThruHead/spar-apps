import "./styles.css"
import { Layer } from "effect"
import { SecureRandom } from "effect/crypto"
import { Router } from "spar"
import { Root } from "./App.tsx"
import { FeedStore, loadsPosts } from "./FeedStore.ts"
import { PostQuery } from "./PostQuery.ts"
import { Server } from "./server/Server.ts"

export { Root }

export const layer = Layer.mergeAll(
  FeedStore.layer([loadsPosts]),
  PostQuery.live,
  Router.Router.layerBrowser,
).pipe(Layer.provide(Server.layer), Layer.provide(SecureRandom.layerWebCrypto))
