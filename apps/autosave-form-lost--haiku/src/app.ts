import { Layer } from "effect"
import { ProfilePage } from "./Profile.tsx"
import { ProfileStore } from "./ProfileStore.ts"
import { ProfileServer } from "./server/ProfileServer.ts"
import "./styles.css"

export const Root = ProfilePage

export const layer = Layer.merge(ProfileStore.layer, ProfileServer.layer)
