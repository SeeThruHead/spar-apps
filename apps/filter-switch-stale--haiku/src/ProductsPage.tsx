import {
  For,
  Props,
  Reactive,
  Router,
  Show,
  compose,
  withHandlers,
  withProps,
  withQuery,
  withStore,
} from "spar"
import { ProductsQuery } from "./ProductsQuery.ts"
import { ProductsParams, categoryOf, productsRoute } from "./routes.ts"

const ariaSelected = (on: boolean): string => (on ? "true" : "false")

export const ProductsPage = compose(
  withProps({ params: Props.Reactive(ProductsParams) }),
  withHandlers((props) => ({
    category: Reactive.map(props.params, (now) => categoryOf(now.category)),
  })),
  withQuery("products", ProductsQuery, (props) => props.category),
  withHandlers((props) => ({
    loaded: Reactive.map(props.products.status, (status) => status === "loaded"),
    loading: Reactive.map(props.products.status, (status) => status !== "loaded"),
    names: Reactive.map(props.products.value, (found) => found ?? []),
    bags: Reactive.map(props.category, (now) => ariaSelected(now === "bags")),
    hats: Reactive.map(props.category, (now) => ariaSelected(now === "hats")),
    shoes: Reactive.map(props.category, (now) => ariaSelected(now === "shoes")),
  })),
  withStore(Router.Router, (router) => ({
    bagsLink: router.link(productsRoute, { category: "bags" }),
    hatsLink: router.link(productsRoute, { category: "hats" }),
    shoesLink: router.link(productsRoute, { category: "shoes" }),
  })),
)((props) => (
  <section>
    <div role="tablist" aria-label="Categories">
      <a
        role="tab"
        href={props.bagsLink.href}
        onClick={props.bagsLink.onClick}
        aria-selected={props.bags}
      >
        Bags
      </a>
      <a
        role="tab"
        href={props.hatsLink.href}
        onClick={props.hatsLink.onClick}
        aria-selected={props.hats}
      >
        Hats
      </a>
      <a
        role="tab"
        href={props.shoesLink.href}
        onClick={props.shoesLink.onClick}
        aria-selected={props.shoes}
      >
        Shoes
      </a>
    </div>
    <Show when={props.loading}>
      <p role="status">Loading products…</p>
    </Show>
    <Show when={props.loaded}>
      <ul role="list" aria-label="Products">
        <For each={props.names} by={(name) => name}>
          {(name) => <li>{name}</li>}
        </For>
      </ul>
    </Show>
  </section>
))
