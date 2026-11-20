import "./styles.css"
import { Layer } from "effect"
import { SecureRandom } from "effect/crypto"
import { KeyValueStore } from "effect/persistence"
import { Router, Tabs } from "spar"
import { NotesStoreLive } from "./NotesStore.ts"
import { SendStoreLive } from "./SendStore.ts"
import { Server } from "./server/Server.ts"
import { ServerStoreLive } from "./server/ServerStore.ts"
import { Shell } from "./Shell.ts"

export const Root = Shell

const stores = Layer.mergeAll(NotesStoreLive, ServerStoreLive)

const withServer = Server.layer.pipe(Layer.provideMerge(stores))

const withSender = SendStoreLive.pipe(Layer.provideMerge(withServer))

export const layer = withSender.pipe(
  Layer.provideMerge(Router.Router.layerBrowser),
  Layer.provide(Tabs.layerBrowser),
  Layer.provide(SecureRandom.layerWebCrypto),
  Layer.provide(KeyValueStore.layerStorage(() => localStorage)),
)
