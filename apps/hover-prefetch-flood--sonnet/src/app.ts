import "./styles.css"
import { Layer } from "effect"
import { CardQuery } from "./Card.ts"
import { Directory } from "./DirectoryPage.ts"
import { HoverStore } from "./HoverStore.ts"
import { Server } from "./server/Server.ts"

export const Root = Directory

export const layer = Layer.merge(HoverStore.layer(), CardQuery.live).pipe(
  Layer.provideMerge(Server.layer),
)
