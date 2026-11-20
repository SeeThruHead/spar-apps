import { Schema } from "effect"
import { Props, Router, View } from "spar"

export const ProductLinkView = View.make(
  "ProductLinkView",
  {
    name: Props.Reactive(Schema.String),
    link: Router.Link,
  },
  (props) => (
    <li>
      <a href={props.link.href} onClick={props.link.onClick}>
        {props.name}
      </a>
    </li>
  ),
)

export const ProductListView = View.make(
  "ProductListView",
  {
    rows: Props.Element,
  },
  (props) => (
    <main>
      <h1>Products</h1>
      <ul aria-label="Products">{props.rows}</ul>
    </main>
  ),
)
