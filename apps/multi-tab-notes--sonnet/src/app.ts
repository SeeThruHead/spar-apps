import "@spar/ui/styles.css"
import "./styles.css"
import { Layer } from "effect"
import { SecureRandom } from "effect/crypto"
import { KeyValueStore } from "effect/persistence"
import { Tabs } from "spar"
import { Notes } from "./Notes.ts"
import { NotesStore } from "./NotesStore.ts"

export const Root = Notes

export const layer = NotesStore.layerDurable({}).pipe(
  Layer.provide(Tabs.layerBrowser),
  Layer.provide(SecureRandom.layerWebCrypto),
  Layer.provide(KeyValueStore.layerStorage(() => localStorage)),
)
