import { Layer } from "effect"
import { ProfileForm } from "./ProfileForm.ts"
import { ProfileStore, reactions } from "./ProfileStore.ts"
import { Server } from "./server/Server.ts"
import "./styles.css"

export const Root = ProfileForm

export const layer = Layer.provide(ProfileStore.layer(reactions), Server.layer)
