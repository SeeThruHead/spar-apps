import "./styles.css"
import { Layer } from "effect"
import { KeyValueStore } from "effect/persistence"
import { Chat } from "./Chat.tsx"
import { ChatStore } from "./ChatStore.ts"
import { ChatServer } from "./server/ChatServer.ts"

export const Root = Chat

export const layer = Layer.mergeAll(ChatStore.layerSaved, ChatServer.layer).pipe(
  Layer.provide(KeyValueStore.layerStorage(() => localStorage)),
)
