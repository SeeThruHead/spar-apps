import "./styles.css"
import { Layer } from "effect"
import { KeyValueStore } from "effect/persistence"
import { BoardPage } from "./Board.ts"
import { BoardStore, boardReactions } from "./BoardStore.ts"
import { Server } from "./server/Server.ts"
import { SyncStore } from "./SyncStore.ts"

export const Root = BoardPage

export const layer = BoardStore.layerDurable({}, boardReactions).pipe(
  Layer.provideMerge(SyncStore.layer()),
  Layer.provide(Server.layer),
  Layer.provide(KeyValueStore.layerStorage(() => localStorage)),
)
