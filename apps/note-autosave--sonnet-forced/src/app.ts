import "./styles.css"
import { Layer } from "effect"
import { SecureRandom } from "effect/crypto"
import { Note, NoteStore, saves } from "./Note.ts"
import { Server } from "./server/Server.ts"

export const Root = Note

export const layer = NoteStore.layer([saves]).pipe(
  Layer.provideMerge(Server.layer),
  Layer.provide(SecureRandom.layerWebCrypto),
)
