import { Layer } from "effect"
import { ProfilePage } from "./ProfilePage.tsx"
import { ProfileStore } from "./ProfileStore.ts"
import { ProfileServer } from "./server/ProfileServer.ts"

export const Root = ProfilePage

export const layer = Layer.merge(ProfileStore.layer, ProfileServer.layer)
