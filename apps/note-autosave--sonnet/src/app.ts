import { Layer } from "effect"
import { SecureRandom } from "effect/crypto"
import { Note } from "./Note.ts"
import { NoteStore, catchUp, saveToServer, settleAfterPause } from "./NoteStore.ts"
import { Server } from "./server/Server.ts"
import "./styles.css"

export const Root = Note

export const layer = Layer.provide(
  NoteStore.layer([settleAfterPause, saveToServer, catchUp]),
  Layer.merge(Server.layer, SecureRandom.layerWebCrypto),
)
