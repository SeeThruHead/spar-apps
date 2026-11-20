import { Layer } from "effect"
import { Root } from "./Root.tsx"
import { ArticlesQuery, AuthorQuery } from "./queries.ts"
import { Server } from "./server/Server.ts"
import "./styles.css"

export { Root }

export const layer = Layer.mergeAll(ArticlesQuery.live, AuthorQuery.live).pipe(
  Layer.provideMerge(Server.layer),
)
