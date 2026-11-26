import { Layer } from "effect"
import { KeyValueStore } from "effect/persistence"
import { DocStore, HistoryStore } from "./Document.ts"
import { Editor } from "./Editor.tsx"
import "./styles.css"

export const Root = Editor

export const layer = Layer.mergeAll(DocStore.layerSaved, HistoryStore.layer).pipe(
  Layer.provide(KeyValueStore.layerStorage(() => localStorage)),
)
