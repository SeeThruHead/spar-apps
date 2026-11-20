import { Layer } from "effect"
import { SecureRandom } from "effect/crypto"
import { KeyValueStore } from "effect/persistence"
import { DocStore } from "./DocStore.ts"
import { HistoryStore } from "./HistoryStore.ts"
import { ViewStore } from "./ViewStore.ts"

export const layer = Layer.mergeAll(
  DocStore.layerDurable({}),
  HistoryStore.layer(),
  ViewStore.layer(),
).pipe(
  Layer.provide(SecureRandom.layerWebCrypto),
  Layer.provide(KeyValueStore.layerStorage(() => localStorage)),
)
