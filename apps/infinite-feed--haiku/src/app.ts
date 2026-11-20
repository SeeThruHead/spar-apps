import { Layer } from "effect"
import { SecureRandom } from "effect/crypto"
import { Router } from "spar"
import "./styles.css"
import { FeedStore, loadsPage } from "./FeedStore.ts"
import { PostQuery } from "./PostQuery.ts"
import { Server } from "./server/Server.ts"
import { Shell } from "./Shell.tsx"

export const Root = Shell

export const layer = Layer.mergeAll(
  FeedStore.layer([loadsPage]),
  PostQuery.live,
  Router.Router.layerBrowser,
).pipe(Layer.provide(Server.layer), Layer.provide(SecureRandom.layerWebCrypto))
