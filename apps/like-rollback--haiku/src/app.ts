import { Layer } from "effect"
import { PhotoGrid } from "./PhotoGrid.ts"
import { likeOnServer, PhotosStore } from "./PhotosStore.ts"
import { LikeServer } from "./server/LikeServer.ts"
import "./styles.css"

export const Root = PhotoGrid

export const layer = PhotosStore.layer([likeOnServer]).pipe(Layer.provide(LikeServer.layer))
