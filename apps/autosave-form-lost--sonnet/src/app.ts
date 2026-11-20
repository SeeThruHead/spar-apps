import { Layer } from "effect"
import { Profile } from "./Profile.tsx"
import { ProfileStore, callServer, continueSave, debounce, startSave } from "./ProfileStore.ts"
import { Server } from "./server/Server.ts"
import "./styles.css"

export const Root = Profile

export const layer = ProfileStore.layer([debounce, startSave, callServer, continueSave]).pipe(
  Layer.provide(Server.layer),
)
