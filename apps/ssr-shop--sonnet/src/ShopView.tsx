import { Schema } from "effect"
import { Props, Router, View } from "spar"

export const LayoutView = View.make(
  "LayoutView",
  {
    home: Router.Link,
    count: Props.Reactive(Schema.Finite),
    page: Props.Element,
  },
  (props) => (
    <div>
      <header>
        <a href={props.home.href} onClick={props.home.onClick}>
          Shop
        </a>
        <output role="status" aria-label="Basket count">
          {props.count}
        </output>
      </header>
      <main>{props.page}</main>
    </div>
  ),
)

export const MissingPageView = View.make("MissingPageView", {}, () => <h1>Page not found</h1>)

export const LoadingTextView = View.make("LoadingTextView", { text: Schema.String }, (props) => (
  <p>{props.text}</p>
))

export const ProductsPageView = View.make(
  "ProductsPageView",
  { loading: Props.Element, items: Props.Element },
  (props) => (
    <section>
      <h1>Products</h1>
      {props.loading}
      {props.items}
    </section>
  ),
)

export const ProductListView = View.make("ProductListView", { rows: Props.Element }, (props) => (
  <ul aria-label="Products">{props.rows}</ul>
))

export const ProductRowView = View.make(
  "ProductRowView",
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
      <span>{props.price}</span>
    </li>
  ),
)

export const OtherRowView = View.make(
  "OtherRowView",
  { name: Props.Reactive(Schema.String), link: Router.Link },
  (props) => (
    <li>
      <a href={props.link.href} onClick={props.link.onClick}>
        {props.name}
      </a>
    </li>
  ),
)

export const ProductPageView = View.make(
  "ProductPageView",
  { loading: Props.Element, missing: Props.Element, found: Props.Element },
  (props) => (
    <div>
      {props.loading}
      {props.missing}
      {props.found}
    </div>
  ),
)

export const LoadingProductView = View.make(
  "LoadingProductView",
  { home: Router.Link, text: Schema.String },
  (props) => (
    <div>
      <a href={props.home.href} onClick={props.home.onClick}>
        All products
      </a>
      <p>{props.text}</p>
    </div>
  ),
)

export const ProductMissingView = View.make(
  "ProductMissingView",
  { home: Router.Link },
  (props) => (
    <div>
      <h1>Product not found</h1>
      <a href={props.home.href} onClick={props.home.onClick}>
        All products
      </a>
    </div>
  ),
)

export const ProductDetailView = View.make(
  "ProductDetailView",
  {
    home: Router.Link,
    name: Props.Reactive(Schema.String),
    price: Props.Reactive(Schema.String),
    description: Props.Reactive(Schema.String),
    disabled: Schema.Boolean,
    onAdd: Props.Action,
    supplierName: Props.Reactive(Schema.String),
    supplierCity: Props.Reactive(Schema.String),
    others: Props.Element,
  },
  (props) => (
    <div>
      <a href={props.home.href} onClick={props.home.onClick}>
        All products
      </a>
      <h1>{props.name}</h1>
      <p>{props.price}</p>
      <p>{props.description}</p>
      <button type="button" disabled={props.disabled} onClick={props.onAdd}>
        Add to basket
      </button>
      <section aria-label="Supplier">
        <h2>Supplier</h2>
        <p>{props.supplierName}</p>
        <p>{props.supplierCity}</p>
      </section>
      <nav aria-label="Other products">
        <ul>{props.others}</ul>
      </nav>
    </div>
  ),
)
