import "./styles.css"
import { Layer } from "effect"
import { KeyValueStore } from "effect/persistence"
import { Router } from "spar"
import { MailStoreLive } from "./MailStore.ts"
import { MessageQuery, MessagesQuery } from "./queries.ts"
import { Server } from "./server/Server.ts"
import { Shell } from "./Shell.ts"

export const Root = Shell

export const layer = Layer.mergeAll(MailStoreLive, MessagesQuery.live, MessageQuery.live).pipe(
  Layer.provideMerge(Layer.mergeAll(Server.layer, Router.Router.layerBrowser)),
  Layer.provide(KeyValueStore.layerStorage(() => localStorage)),
)
