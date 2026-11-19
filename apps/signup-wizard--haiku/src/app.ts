import "@spar/ui/styles.css"
import "./styles.css"
import { Layer } from "effect"
import { SecureRandom } from "effect/crypto"
import { Signup } from "./Signup.ts"
import { SignupServerLive } from "./server/SignupServer.ts"
import { SignupStore, signupReactions } from "./SignupStore.ts"

export const Root = Signup

export const layer = SignupStore.layer(signupReactions).pipe(
  Layer.provide(SignupServerLive),
  Layer.provide(SecureRandom.layerWebCrypto),
)
