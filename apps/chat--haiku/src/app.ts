import { Layer } from "effect"
import "./styles.css"
import { Chat } from "./Chat.ts"
import { ChatStore, deliver, redeliver } from "./ChatStore.ts"
import { ChatServer } from "./server/ChatServer.ts"

export const Root = Chat

export const layer = ChatStore.layer([deliver, redeliver]).pipe(
  Layer.provideMerge(ChatServer.layer),
)
