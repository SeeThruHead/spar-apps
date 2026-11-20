import { Layer } from "effect"
import { Photos } from "./Photos.ts"
import { PhotosStore, sendLike } from "./PhotosStore.ts"
import { Server } from "./server/Server.ts"
import "./styles.css"

export const Root = Photos

export const layer = PhotosStore.layer([sendLike]).pipe(Layer.provide(Server.layer))
