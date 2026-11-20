import "./styles.css"
import { Layer } from "effect"
import { SecureRandom } from "effect/crypto"
import { DirectoryStore, fetchOnFocus, fetchOnHover } from "./DirectoryStore.ts"
import { Directory } from "./Directory.tsx"
import { Server } from "./server/Server.ts"

export const Root = Directory

export const layer = DirectoryStore.layer([fetchOnHover, fetchOnFocus]).pipe(
  Layer.provide(Layer.mergeAll(Server.layer, SecureRandom.layerWebCrypto)),
)
