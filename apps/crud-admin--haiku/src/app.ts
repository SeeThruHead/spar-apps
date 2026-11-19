import { Layer } from "effect"
import { SecureRandom } from "effect/crypto"
import "@spar/ui/styles.css"
import "./styles.css"
import { Staff } from "./Staff.ts"
import { StaffStore } from "./StaffStore.ts"

export const Root = Staff

export const layer = Layer.provide(StaffStore.layer(), SecureRandom.layerWebCrypto)
