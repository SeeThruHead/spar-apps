import { Layer } from "effect"
import { KeyValueStore } from "effect/persistence"
import "./styles.css"
import { DocumentsStore } from "./DocumentsStore.ts"
import { Toolbar } from "./Toolbar.ts"

export const Root = Toolbar

export const layer = DocumentsStore.layerDurable({}).pipe(
  Layer.provide(KeyValueStore.layerStorage(() => localStorage)),
)
