import "./styles.css"
import { Layer } from "effect"
import { SecureRandom } from "effect/crypto"
import { KeyValueStore } from "effect/persistence"
import { Router } from "spar"
import { MailStore, mailReactions } from "./MailStore.ts"
import { ListQuery, MessageQuery } from "./Queries.ts"
import { Server } from "./server/Server.ts"
import { Shell } from "./Shell.tsx"

export const Root = Shell

export const layer = Layer.mergeAll(
  MailStore.layerDurable({}, mailReactions),
  ListQuery.live,
  MessageQuery.live,
).pipe(
  Layer.provideMerge(Layer.mergeAll(Server.layer, Router.Router.layerBrowser)),
  Layer.provide(SecureRandom.layerWebCrypto),
  Layer.provide(KeyValueStore.layerStorage(() => localStorage)),
)
