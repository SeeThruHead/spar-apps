import "@spar/ui/styles.css"
import "./styles.css"
import { Layer } from "effect"
import { SecureRandom } from "effect/crypto"
import { KeyValueStore } from "effect/persistence"
import { Tabs } from "spar"
import { Board } from "./Board.ts"
import { BoardStoreLive } from "./BoardStore.ts"

export const Root = Board

export const layer = BoardStoreLive.pipe(
  Layer.provide(Tabs.layerBrowser),
  Layer.provide(SecureRandom.layerWebCrypto),
  Layer.provide(KeyValueStore.layerStorage(() => localStorage)),
)
