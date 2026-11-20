import "./styles.css"
import { Layer } from "effect"
import { KeyValueStore } from "effect/persistence"
import { Board } from "./Board.ts"
import { BoardStore } from "./BoardStore.ts"

export const Root = Board

export const layer = BoardStore.layerDurable({}).pipe(
  Layer.provide(KeyValueStore.layerStorage(() => localStorage)),
)
