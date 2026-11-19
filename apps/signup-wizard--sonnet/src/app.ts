import { Layer } from "effect"
import { SecureRandom } from "effect/crypto"
import { SignupRoot } from "./Signup.ts"
import { SignupStore, checkUsername, register } from "./SignupStore.ts"
import { Server } from "./server/Server.ts"
import "./styles.css"

export const Root = SignupRoot

export const layer = Layer.provide(
  SignupStore.layer([checkUsername, register]),
  Layer.mergeAll(Server.layer, SecureRandom.layerWebCrypto),
)
