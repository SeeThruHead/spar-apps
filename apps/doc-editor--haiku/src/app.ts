import { Layer } from "effect"
import { KeyValueStore } from "effect/persistence"
import "./styles.css"
import { DocStore } from "./Document.ts"
import { Editor } from "./Editor.tsx"

export const Root = Editor

export const layer = DocStore.layerSaved.pipe(
  Layer.provide(KeyValueStore.layerStorage(() => localStorage)),
)
