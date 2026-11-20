import { Layer } from "effect"
import { KeyValueStore } from "effect/persistence"
import { Router } from "spar"
import { NotesStoreLive } from "./NotesStore.ts"
import { Shell } from "./Shell.ts"
import { Server } from "./server/Server.ts"
import { ServerStore } from "./server/ServerStore.ts"

export const Root = Shell

const serverStore = ServerStore.layerDurable({})

const server = Server.layer.pipe(Layer.provide(serverStore))

const stores = NotesStoreLive.pipe(Layer.provide(server))

export const layer = Layer.mergeAll(stores, serverStore, Router.Router.layerBrowser).pipe(
  Layer.provide(KeyValueStore.layerStorage(() => localStorage)),
)
