import { Layer } from "effect"
import { KeyValueStore } from "effect/persistence"
import "./styles.css"
import { DocStore, HistoryStore } from "./Document.ts"
import { Editor } from "./Editor.tsx"

export const Root = Editor

export const layer = Layer.mergeAll(DocStore.layerSaved, HistoryStore.layer).pipe(
  Layer.provide(KeyValueStore.layerStorage(() => localStorage)),
)
