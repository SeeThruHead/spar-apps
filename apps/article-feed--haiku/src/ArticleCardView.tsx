import { Schema } from "effect"
import { Props, View } from "spar"

export const ArticleCardView = View.make(
  "ArticleCardView",
  {
    title: Props.Reactive(Schema.String),
    author: Props.Reactive(Schema.String),
  },
  (props) => (
    <li>
      <article role="article" aria-label={props.title}>
        <h2>{props.title}</h2>
        <p>By {props.author}</p>
      </article>
    </li>
  ),
)
