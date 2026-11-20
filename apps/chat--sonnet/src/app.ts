import "./styles.css"
import { Layer } from "effect"
import { Chat } from "./Chat.tsx"
import { ChatStore, sendOnRetry, sendOnSubmit } from "./ChatStore.ts"
import { Server } from "./server/Server.ts"

export const Root = Chat

export const layer = ChatStore.layer([sendOnSubmit, sendOnRetry]).pipe(
  Layer.provideMerge(Server.layer),
)
