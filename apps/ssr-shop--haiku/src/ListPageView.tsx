import { Schema } from "effect"
import { Props, Router, View } from "spar"

export const ListPageView = View.make(
  "ListPageView",
  {
    heading: Props.Reactive(Schema.String),
    list: Props.Element,
  },
  (props) => (
    <section>
      <h1>{props.heading}</h1>
      {props.list}
    </section>
  ),
)

export const ProductListView = View.make(
  "ProductListView",
  {
    items: Props.Element,
  },
  (props) => <ul aria-label="Products">{props.items}</ul>,
)

export const ProductItemView = View.make(
  "ProductItemView",
  {
    name: Props.Reactive(Schema.String),
    price: Props.Reactive(Schema.String),
    link: Router.Link,
  },
  (props) => (
    <li>
      <a href={props.link.href} onClick={props.link.onClick}>
        {props.name}
      </a>{" "}
      {props.price}
    </li>
  ),
)
