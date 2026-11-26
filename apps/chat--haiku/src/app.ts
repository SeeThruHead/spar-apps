import { Layer } from "effect"
import { KeyValueStore } from "effect/persistence"
import { ChatRoom } from "./ChatRoom.tsx"
import { ChatStore } from "./ChatStore.ts"
import { ChatServer } from "./server/ChatServer.ts"
import "./styles.css"

export const Root = ChatRoom

export const layer = ChatStore.layerSaved.pipe(
  Layer.provideMerge(ChatServer.layer),
  Layer.provide(KeyValueStore.layerStorage(() => localStorage)),
)
