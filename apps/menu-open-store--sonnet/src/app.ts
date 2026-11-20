import "./styles.css"
import { Layer } from "effect"
import { SecureRandom } from "effect/crypto"
import { KeyValueStore } from "effect/persistence"
import { Root as DocsRoot } from "./Docs.ts"
import { DocsStore } from "./DocsStore.ts"

export const Root = DocsRoot

export const layer = DocsStore.layerDurable({}).pipe(
  Layer.provide(Layer.merge(KeyValueStore.layerStorage(() => localStorage), SecureRandom.layerWebCrypto)),
)
