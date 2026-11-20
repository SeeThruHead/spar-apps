import { Layer } from "effect"
import "./styles.css"
import { saveInFlight, ProfileStore, waitForEdits } from "./ProfileStore.ts"
import { ProfileServer } from "./server/ProfileServer.ts"

export { Root } from "./ProfileForm.tsx"

export const layer = ProfileStore.layer([waitForEdits, saveInFlight]).pipe(
  Layer.provide(ProfileServer.layer),
)
