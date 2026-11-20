import { Schema } from "effect"
import { Props, Router, View } from "spar"

export const ProductPageView = View.make(
  "ProductPageView",
  {
    back: Router.Link,
    loading: Props.Element,
    missing: Props.Element,
    found: Props.Element,
  },
  (props) => (
    <div>
      <p>
        <a href={props.back.href} onClick={props.back.onClick}>
          All products
        </a>
      </p>
      {props.loading}
      {props.missing}
      {props.found}
    </div>
  ),
)

export const LoadingProductView = View.make("LoadingProductView", {}, () => (
  <p>Loading product...</p>
))

export const MissingProductView = View.make("MissingProductView", {}, () => (
  <h1>Product not found</h1>
))

export const ProductDetailView = View.make(
  "ProductDetailView",
  {
    name: Props.Reactive(Schema.String),
    price: Props.Reactive(Schema.String),
    description: Props.Reactive(Schema.String),
    disabled: Props.Reactive(Schema.Boolean),
    supplierName: Props.Reactive(Schema.String),
    supplierCity: Props.Reactive(Schema.String),
    onAdd: Props.Action,
    others: Props.Element,
  },
  (props) => (
    <section>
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
    </section>
  ),
)

export const OtherProductView = View.make(
  "OtherProductView",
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
