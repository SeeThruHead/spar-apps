import { For, Props, Reactive, Show, compose, withHandlers, withProps, withQuery, withStore } from "spar"
import { Router } from "spar"
import { ProductsQuery } from "./ProductsQuery.ts"
import { Params, home } from "./routes.ts"
import type { Category } from "./server/Server.ts"

const categoryOf = (params: typeof Params.Type): Category =>
  params.category === "hats" ? "hats" : params.category === "shoes" ? "shoes" : "bags"

export const ProductsPage = compose(
  withProps({ params: Props.Reactive(Params) }),
  withQuery("products", ProductsQuery, (props) => Reactive.map(props.params, categoryOf)),
  withStore(Router.Router, (router) => ({
    bagsLink: router.link(home, { category: "bags" }),
    hatsLink: router.link(home, { category: "hats" }),
    shoesLink: router.link(home, { category: "shoes" }),
  })),
  withHandlers((props) => ({
    bagsSelected: Reactive.map(props.params, (now) => categoryOf(now) === "bags"),
    hatsSelected: Reactive.map(props.params, (now) => categoryOf(now) === "hats"),
    shoesSelected: Reactive.map(props.params, (now) => categoryOf(now) === "shoes"),
    loading: Reactive.map(props.products.status, (status) => status !== "loaded"),
    ready: Reactive.map(props.products.status, (status) => status === "loaded"),
    items: Reactive.map(props.products.value, (found) => found ?? []),
  })),
)((props) => (
  <section>
    <h1>Products</h1>
    <div role="tablist" aria-label="Categories">
      <a
        role="tab"
        href={props.bagsLink.href}
        aria-selected={props.bagsSelected}
        onClick={props.bagsLink.onClick}
      >
        Bags
      </a>
      <a
        role="tab"
        href={props.hatsLink.href}
        aria-selected={props.hatsSelected}
        onClick={props.hatsLink.onClick}
      >
        Hats
      </a>
      <a
        role="tab"
        href={props.shoesLink.href}
        aria-selected={props.shoesSelected}
        onClick={props.shoesLink.onClick}
      >
        Shoes
      </a>
    </div>
    <Show when={props.loading}>
      <p role="status">Loading products…</p>
    </Show>
    <Show when={props.ready}>
      <ul role="list" aria-label="Products">
        <For each={props.items} by={(name) => name}>
          {(name) => <li role="listitem">{name}</li>}
        </For>
      </ul>
    </Show>
  </section>
))
