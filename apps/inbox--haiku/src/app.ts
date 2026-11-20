import { Layer } from "effect"
import { KeyValueStore } from "effect/persistence"
import { Router } from "spar"
import "./styles.css"
import { MailServerLive } from "./server/MailServer.ts"
import { MailStore, resumesMoves, sendsMoves } from "./MailStore.ts"
import { MessageQuery, MessagesQuery } from "./queries.ts"
import { Root as Shell } from "./Root.tsx"
import { ViewStore, checksRead, expiresToast } from "./ViewStore.ts"

export const Root = Shell

export const layer = Layer.mergeAll(
  MailStore.layerDurable({}, [sendsMoves, resumesMoves]),
  ViewStore.layer([checksRead, expiresToast]),
  MessagesQuery.live,
  MessageQuery.live,
  Router.Router.layerBrowser,
).pipe(
  Layer.provide(MailServerLive),
  Layer.provide(KeyValueStore.layerStorage(() => localStorage)),
)
