import { Schema } from "effect"
import { Props, Router, View } from "spar"

export const RootView = View.make("RootView", { page: Props.Element }, (props) => (
  <div class="shop">{props.page}</div>
))

export const MissingView = View.make("MissingView", {}, () => (
  <main>
    <p>Page not found</p>
  </main>
))

export const ListView = View.make(
  "ListView",
  { lamp: Router.Link, kettle: Router.Link },
  (props) => (
    <main>
      <h1>Products</h1>
      <ul aria-label="Products">
        <li>
          <a href={props.lamp.href} onClick={props.lamp.onClick}>
            Desk lamp
          </a>
        </li>
        <li>
          <a href={props.kettle.href} onClick={props.kettle.onClick}>
            Kettle
          </a>
        </li>
      </ul>
    </main>
  ),
)

export const ProductPageView = View.make(
  "ProductPageView",
  {
    home: Router.Link,
    product: Props.Element,
    stock: Props.Element,
    reviews: Props.Element,
  },
  (props) => (
    <main>
      <a href={props.home.href} onClick={props.home.onClick}>
        All products
      </a>
      {props.product}
      {props.stock}
      {props.reviews}
    </main>
  ),
)

export const ProductDetailView = View.make(
  "ProductDetailView",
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

export const ProductView = View.make(
  "ProductView",
  { message: Props.Reactive(Schema.String), detail: Props.Element },
  (props) => (
    <section aria-label="Product">
      <span>{props.message}</span>
      {props.detail}
    </section>
  ),
)

export const StockView = View.make(
  "StockView",
  { message: Props.Reactive(Schema.String) },
  (props) => (
    <section aria-label="Stock">
      <span>{props.message}</span>
    </section>
  ),
)

export const ReviewRowView = View.make(
  "ReviewRowView",
  { text: Props.Reactive(Schema.String) },
  (props) => <li>{props.text}</li>,
)

export const ReviewListView = View.make("ReviewListView", { rows: Props.Element }, (props) => (
  <ul aria-label="Reviews">{props.rows}</ul>
))

export const ReviewsView = View.make(
  "ReviewsView",
  { message: Props.Reactive(Schema.String), list: Props.Element },
  (props) => (
    <section aria-label="Reviews">
      <h2>Reviews</h2>
      <span>{props.message}</span>
      {props.list}
    </section>
  ),
)
