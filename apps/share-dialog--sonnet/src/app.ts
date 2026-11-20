import "./styles.css"
import { Layer } from "effect"
import { Page } from "./Share.ts"
import { ShareStore, sendsInvite, sendsRemoval } from "./ShareStore.ts"
import { ShareServer } from "./server/Server.ts"

export const Root = Page

export const layer = ShareStore.layer([sendsInvite, sendsRemoval]).pipe(
  Layer.provide(ShareServer.layer),
)
