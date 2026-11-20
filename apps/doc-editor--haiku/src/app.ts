import { Layer } from "effect"
import { KeyValueStore } from "effect/persistence"
import { DocStore, HistoryStore } from "./document.ts"
import { Editor } from "./Editor.tsx"

export const Root = Editor

export const layer = Layer.merge(DocStore.layerDurable({}), HistoryStore.layer()).pipe(
  Layer.provide(KeyValueStore.layerStorage(() => localStorage)),
)
