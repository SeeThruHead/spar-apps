import { Layer } from "effect"
import "./styles.css"
import { Feed } from "./Feed.ts"
import { ArticlesQuery, AuthorQuery } from "./queries.ts"
import { Server } from "./server/Server.ts"

export const Root = Feed

export const layer = Layer.mergeAll(ArticlesQuery.live, AuthorQuery.live).pipe(
  Layer.provideMerge(Server.layer),
)
