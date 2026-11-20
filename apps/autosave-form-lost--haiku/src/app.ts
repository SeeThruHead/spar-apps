import { Layer } from "effect"
import { ProfilePage } from "./ProfilePage.tsx"
import {
  ProfileStore,
  callServer,
  pauseAfterEdit,
  startAfterAnswer,
  startAfterWait,
} from "./ProfileStore.ts"
import { ProfileServer } from "./server/ProfileServer.ts"
import "./styles.css"

export const Root = ProfilePage

export const layer = ProfileStore.layer([
  pauseAfterEdit,
  startAfterWait,
  startAfterAnswer,
  callServer,
]).pipe(Layer.provide(ProfileServer.layer))
