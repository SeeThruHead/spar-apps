import { Layer } from "effect"
import { KeyValueStore } from "effect/persistence"
import "./styles.css"
import { ChatRoom } from "./ChatRoom.tsx"
import { ChatStore } from "./ChatStore.ts"
import { ChatServer } from "./server/ChatServer.ts"

export const Root = ChatRoom

export const layer = Layer.mergeAll(ChatStore.layerSaved, ChatServer.layer).pipe(
  Layer.provide(KeyValueStore.layerStorage(() => localStorage)),
)
