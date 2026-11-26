import "./styles.css"
import { Layer } from "effect"
import { SecureRandom } from "effect/crypto"
import { KeyValueStore } from "effect/persistence"
import { DocStore, HistoryStore } from "./Document.ts"
import { Editor } from "./Editor.tsx"

export const Root = Editor

export const layer = Layer.mergeAll(DocStore.layerSaved, HistoryStore.layer).pipe(
  Layer.provide(KeyValueStore.layerStorage(() => localStorage)),
  Layer.provide(SecureRandom.layerWebCrypto),
)
