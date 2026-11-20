import { Schema } from "effect"
import { Props, Router, View } from "spar"

export const ReviewItemView = View.make(
  "ReviewItemView",
  {
    text: Props.Reactive(Schema.String),
  },
  (props) => <li>{props.text}</li>,
)

export const ReviewListView = View.make(
  "ReviewListView",
  {
    items: Props.Element,
  },
  (props) => <ul aria-label="Reviews">{props.items}</ul>,
)

export const ProductDetailsView = View.make(
  "ProductDetailsView",
  {
    name: Props.Reactive(Schema.String),
    description: Props.Reactive(Schema.String),
    price: Props.Reactive(Schema.String),
  },
  (props) => (
    <div>
      <h1>{props.name}</h1>
      <p>{props.description}</p>
      <p>{props.price}</p>
    </div>
  ),
)

export const ProductPageView = View.make(
  "ProductPageView",
  {
    link: Router.Link,
    productNote: Props.Reactive(Schema.String),
    details: Props.Element,
    stock: Props.Reactive(Schema.String),
    reviewsNote: Props.Reactive(Schema.String),
    reviews: Props.Element,
  },
  (props) => (
    <main>
      <a href={props.link.href} onClick={props.link.onClick}>
        All products
      </a>
      <section role="region" aria-label="Product">
        <p>{props.productNote}</p>
        {props.details}
      </section>
      <section role="region" aria-label="Stock">
        <p>{props.stock}</p>
      </section>
      <section role="region" aria-label="Reviews">
        <h2>Reviews</h2>
        <p>{props.reviewsNote}</p>
        {props.reviews}
      </section>
    </main>
  ),
)
