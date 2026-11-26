import { Layer } from "effect"
import { ArticleFeed } from "./ArticleFeed.tsx"
import { ArticlesQuery, AuthorQuery } from "./queries.ts"
import { ArticleServer } from "./server/ArticleServer.ts"
import "./styles.css"

export const Root = ArticleFeed

export const layer = Layer.merge(ArticlesQuery.live, AuthorQuery.live).pipe(
  Layer.provideMerge(ArticleServer.layer),
)
