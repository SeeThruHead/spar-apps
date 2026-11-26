import { Layer } from "effect"
import "./styles.css"
import { ArticlesQuery, AuthorQuery, CallsQuery } from "./Articles.ts"
import { Feed } from "./Feed.tsx"
import { Server } from "./server/Server.ts"

export const Root = Feed

export const layer = Layer.mergeAll(ArticlesQuery.live, AuthorQuery.live).pipe(
  Layer.provideMerge(CallsQuery.live),
  Layer.provide(Server.layer),
)
