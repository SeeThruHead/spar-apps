import { Schema } from "effect"
import { Props, Router, View } from "spar"

const Selected = Schema.Literals(["true", "false"])

export const MissingView = View.make("MissingView", {}, () => <p>Page not found</p>)

export const RootView = View.make("RootView", { page: Props.Element }, ({ page }) => (
  <main>{page}</main>
))

export const LoadingView = View.make("LoadingView", {}, () => (
  <p role="status">Loading products…</p>
))

export const ProductRowView = View.make(
  "ProductRowView",
  { text: Props.Reactive(Schema.String) },
  ({ text }) => <li role="listitem">{text}</li>,
)

export const ProductListView = View.make("ProductListView", { rows: Props.Element }, ({ rows }) => (
  <ul role="list" aria-label="Products">
    {rows}
  </ul>
))

export const PageView = View.make(
  "PageView",
  {
    bags: Router.Link,
    hats: Router.Link,
    shoes: Router.Link,
    bagsSelected: Props.Reactive(Selected),
    hatsSelected: Props.Reactive(Selected),
    shoesSelected: Props.Reactive(Selected),
    loading: Props.Element,
    list: Props.Element,
  },
  (props) => (
    <div class="page">
      <h1>Products</h1>
      <div role="tablist" aria-label="Categories">
        <a
          role="tab"
          href={props.bags.href}
          onClick={props.bags.onClick}
          aria-selected={props.bagsSelected}
        >
          Bags
        </a>
        <a
          role="tab"
          href={props.hats.href}
          onClick={props.hats.onClick}
          aria-selected={props.hatsSelected}
        >
          Hats
        </a>
        <a
          role="tab"
          href={props.shoes.href}
          onClick={props.shoes.onClick}
          aria-selected={props.shoesSelected}
        >
          Shoes
        </a>
      </div>
      <div class="content">
        {props.loading}
        {props.list}
      </div>
    </div>
  ),
)
