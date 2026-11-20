import { Layer } from "effect"
import "./styles.css"
import { DocumentPage } from "./DocumentPage.ts"
import { ShareStore, shareReactions } from "./ShareStore.ts"
import { Sharing } from "./server/Sharing.ts"

export const Root = DocumentPage

export const layer = ShareStore.layer(shareReactions).pipe(Layer.provide(Sharing.layer))
