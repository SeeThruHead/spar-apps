import { Schema } from "effect"
import { For, Props, compose, withProps } from "spar"
import { ArticleCard } from "./ArticleCard.tsx"
import { Article } from "./domain.ts"

export const ArticleList = compose(withProps({ articles: Props.Reactive(Schema.Array(Article)) }))(
  (props) => (
    <ul aria-label="Articles">
      <For each={props.articles} by={(article) => String(article.id)}>
        {(article) => (
          <li>
            <ArticleCard article={article} />
          </li>
        )}
      </For>
    </ul>
  ),
)
