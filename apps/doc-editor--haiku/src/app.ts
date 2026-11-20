import { Layer } from "effect"
import { KeyValueStore } from "effect/persistence"
import "./styles.css"
import { DocumentPage } from "./Document.ts"
import { DocumentStore } from "./DocumentStore.ts"

export const Root = DocumentPage

export const layer = DocumentStore.layerDurable({}).pipe(
  Layer.orDie,
  Layer.provide(KeyValueStore.layerStorage(() => localStorage)),
)
