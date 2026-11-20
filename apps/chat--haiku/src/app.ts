import "@spar/ui/styles.css"
import "./styles.css"
import { Layer } from "effect"
import { Chat } from "./Chat.tsx"
import { ChatStore, reactions } from "./ChatStore.ts"
import { ChatServer } from "./server/ChatServer.ts"

export const Root = Chat

export const layer = ChatStore.layer(reactions).pipe(Layer.provideMerge(ChatServer.layer))
