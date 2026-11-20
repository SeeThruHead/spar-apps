import "./styles.css"
import { Layer } from "effect"
import { SecureRandom } from "effect/crypto"
import { KeyValueStore } from "effect/persistence"
import { DocStore } from "./DocStore.ts"
import { Editor } from "./Editor.tsx"
import { EditorStore } from "./EditorStore.ts"

export const Root = Editor

export const layer = Layer.merge(DocStore.layerDurable({}), EditorStore.layer()).pipe(
  Layer.provide(SecureRandom.layerWebCrypto),
  Layer.provide(KeyValueStore.layerStorage(() => localStorage)),
)
