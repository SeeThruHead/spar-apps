import { Layer } from "effect"
import "./styles.css"
import { Chat } from "./Chat.tsx"
import { ChatStore, deliverRetried, deliverSubmitted } from "./ChatStore.ts"
import { Server } from "./server/Server.ts"

export const Root = Chat

export const layer = ChatStore.layer([deliverSubmitted, deliverRetried]).pipe(
  Layer.provideMerge(Server.layer),
)
