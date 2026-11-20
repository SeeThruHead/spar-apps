import "./styles.css"
import { Layer } from "effect"
import { SecureRandom } from "effect/crypto"
import { KeyValueStore } from "effect/persistence"
import { BoardPage } from "./Board.ts"
import { BoardStoreLive } from "./BoardStore.ts"
import { Server } from "./server/Server.ts"
import { SyncStore } from "./SyncStore.ts"

export const Root = BoardPage

export const layer = BoardStoreLive.pipe(
  Layer.provideMerge(Layer.merge(SyncStore.layer(), Server.layer)),
  Layer.provide(SecureRandom.layerWebCrypto),
  Layer.provide(KeyValueStore.layerStorage(() => localStorage)),
)
