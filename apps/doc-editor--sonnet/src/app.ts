import "./styles.css"
import { Layer } from "effect"
import { KeyValueStore } from "effect/persistence"
import { Doc } from "./Doc.ts"
import { DocStore, persistence } from "./DocStore.ts"
import { SavedStore } from "./SavedStore.ts"

export const Root = Doc

export const layer = DocStore.layer(persistence).pipe(
  Layer.provideMerge(SavedStore.layerDurable({})),
  Layer.provide(KeyValueStore.layerStorage(() => localStorage)),
)
