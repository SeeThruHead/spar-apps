import "./styles.css"
import { Layer } from "effect"
import { SecureRandom } from "effect/crypto"
import { KeyValueStore } from "effect/persistence"
import { Shell } from "./pages.ts"
import { RecipesStore } from "./RecipesStore.ts"

export const Root = Shell

export const layer = RecipesStore.layerDurable({}).pipe(
  Layer.provide(KeyValueStore.layerStorage(() => localStorage)),
  Layer.provide(SecureRandom.layerWebCrypto),
)
