import { Layer } from "effect"
import "./styles.css"
import { ChatStore, sendsPosted, sendsRetried } from "./ChatStore.ts"
import { Room } from "./Room.tsx"
import { ChatServer } from "./server/ChatServer.ts"

export const Root = Room

export const layer = ChatStore.layer([sendsPosted, sendsRetried]).pipe(
  Layer.provideMerge(ChatServer.layer),
)
