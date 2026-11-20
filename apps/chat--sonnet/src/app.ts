import "./styles.css"
import { Layer } from "effect"
import { Chat } from "./Chat.ts"
import { MessageStoreLive } from "./MessageStore.ts"
import { Server } from "./server/Server.ts"

export const Root = Chat

export const layer = MessageStoreLive.pipe(Layer.provideMerge(Server.layer))
