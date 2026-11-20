import { Layer } from "effect"
import "./styles.css"
import { ProfilePage } from "./ProfilePage.ts"
import { ProfileStore, profileReactions } from "./ProfileStore.ts"
import { ProfileServer } from "./server/ProfileServer.ts"

export const Root = ProfilePage

export const layer = ProfileStore.layer(profileReactions).pipe(Layer.provide(ProfileServer.layer))
