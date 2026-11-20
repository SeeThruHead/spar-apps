import "./styles.css"
import { Layer } from "effect"
import { SecureRandom } from "effect/crypto"
import { KeyValueStore } from "effect/persistence"
import { RecipesStore } from "./RecipesStore.ts"
import { Shell } from "./Shell.ts"

export const Root = Shell

export const layer = RecipesStore.layerDurable({}).pipe(
  Layer.provide(SecureRandom.layerWebCrypto),
  Layer.provide(KeyValueStore.layerStorage(() => localStorage)),
)
