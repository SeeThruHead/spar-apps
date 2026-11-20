import { Schema } from "effect"
import { Props, Router, View } from "spar"

export const LoadingView = View.make("LoadingView", {}, () => (
  <p role="status">Loading products…</p>
))

export const ProductItemView = View.make(
  "ProductItemView",
  {
    name: Props.Reactive(Schema.String),
  },
  (props) => <li role="listitem">{props.name}</li>,
)

export const ProductListView = View.make(
  "ProductListView",
  {
    rows: Props.Element,
  },
  (props) => (
    <ul role="list" aria-label="Products">
      {props.rows}
    </ul>
  ),
)

export const CategoryTab = View.make(
  "CategoryTab",
  {
    label: Schema.String,
    link: Router.Link,
    selected: Props.Reactive(Schema.String),
  },
  (props) => (
    <a
      role="tab"
      href={props.link.href}
      onClick={props.link.onClick}
      aria-selected={props.selected}
    >
      {props.label}
    </a>
  ),
)

export const ProductsView = View.make(
  "ProductsView",
  {
    bagsLink: Router.Link,
    hatsLink: Router.Link,
    shoesLink: Router.Link,
    bagsSelected: Props.Reactive(Schema.String),
    hatsSelected: Props.Reactive(Schema.String),
    shoesSelected: Props.Reactive(Schema.String),
    loading: Props.Element,
    list: Props.Element,
  },
  (props) => (
    <main>
      <h1>Products</h1>
      <div role="tablist" aria-label="Categories">
        <CategoryTab label="Bags" link={props.bagsLink} selected={props.bagsSelected} />
        <CategoryTab label="Hats" link={props.hatsLink} selected={props.hatsSelected} />
        <CategoryTab label="Shoes" link={props.shoesLink} selected={props.shoesSelected} />
      </div>
      {props.loading}
      {props.list}
    </main>
  ),
)

export const MissingView = View.make("MissingView", {}, () => <p>Page not found</p>)

export const RootView = View.make(
  "RootView",
  {
    page: Props.Element,
  },
  (props) => <div class="app">{props.page}</div>,
)
