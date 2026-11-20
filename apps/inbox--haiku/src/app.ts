import "./styles.css"
import { Layer } from "effect"
import { KeyValueStore } from "effect/persistence"
import { Router } from "spar"
import { MailStore, mailReactions } from "./MailStore.ts"
import { MessageQuery, MessagesQuery } from "./Queries.ts"
import { MailServer } from "./server/MailServer.ts"
import { Shell } from "./Shell.ts"

export const Root = Shell

export const layer = Layer.mergeAll(
  MailStore.layerDurable({}, mailReactions),
  MessagesQuery.live,
  MessageQuery.live,
).pipe(
  Layer.provideMerge(Layer.mergeAll(MailServer.layer, Router.Router.layerBrowser)),
  Layer.provide(KeyValueStore.layerStorage(() => localStorage)),
)
