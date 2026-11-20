import { Schema } from "effect"
import { Props, View } from "spar"

export const ArticleCardView = View.make(
  "ArticleCardView",
  {
    title: Props.Reactive(Schema.String),
    byline: Props.Reactive(Schema.String),
  },
  (props) => (
    <li>
      <article aria-label={props.title}>
        <h2>{props.title}</h2>
        <p>{props.byline}</p>
      </article>
    </li>
  ),
)

export const ArticleListView = View.make(
  "ArticleListView",
  { rows: Props.Element },
  (props) => <ul aria-label="Articles">{props.rows}</ul>,
)
