import { Layer } from "effect"
import "./styles.css"
import { CardQuery } from "./CardQuery.ts"
import { Directory } from "./Directory.tsx"
import { DirectoryStore } from "./DirectoryStore.ts"
import { Server } from "./server/Server.ts"

export const Root = Directory

export const layer = CardQuery.live.pipe(
  Layer.provideMerge(DirectoryStore.layer()),
  Layer.provideMerge(Server.layer),
)
