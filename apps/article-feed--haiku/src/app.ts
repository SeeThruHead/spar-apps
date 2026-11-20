import "./styles.css"
import { Layer } from "effect"
import { Feed } from "./Feed.tsx"
import { ArticlesQuery, AuthorQuery } from "./Queries.ts"
import { Server } from "./server/Server.ts"

export const Root = Feed

export const layer = Layer.mergeAll(ArticlesQuery.live, AuthorQuery.live).pipe(
  Layer.provideMerge(Server.layer),
)
