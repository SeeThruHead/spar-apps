import { Layer } from "effect"
import { ProfileStore, reactions } from "./ProfileStore.ts"
import { ProfilePage } from "./Profile.tsx"
import { Server } from "./server/Server.ts"
import "./styles.css"

export const Root = ProfilePage

export const layer = ProfileStore.layer(reactions).pipe(Layer.provideMerge(Server.layer))
