import { Schema } from "effect"
import { For, Props, Reactive, Show, compose, withProps } from "spar"
import { LinkItem } from "./routes.ts"

export const Region = compose(
  withProps({
    label: Schema.String,
    heading: Props.Reactive(Schema.String),
    ready: Props.Reactive(Schema.Boolean),
    waiting: Props.Reactive(Schema.Boolean),
    links: Props.Reactive(Schema.Array(LinkItem)),
    inner: Props.Element,
  }),
)((props) => (
  <section aria-label={props.label}>
    <Show when={props.ready}>
      <h2>{props.heading}</h2>
    </Show>
    <Show when={props.waiting}>
      <p role="status">Loading</p>
    </Show>
    <ul>
      <For each={props.links} by={(link) => link.href}>
        {(link) => (
          <li>
            <a href={Reactive.map(link, (now) => now.href)}>{Reactive.map(link, (now) => now.text)}</a>
          </li>
        )}
      </For>
    </ul>
    {props.inner}
  </section>
))

export const Crumbs = compose(withProps({ crumbs: Props.Reactive(Schema.Array(LinkItem)) }))(
  (props) => (
    <nav aria-label="Breadcrumbs">
      <ol>
        <For each={props.crumbs} by={(crumb) => crumb.href}>
          {(crumb) => (
            <li>
              <a href={Reactive.map(crumb, (now) => now.href)}>
                {Reactive.map(crumb, (now) => now.text)}
              </a>
            </li>
          )}
        </For>
      </ol>
    </nav>
  ),
)

export const EmptyView = compose(withProps({}))(() => <span hidden></span>)

export const NotFoundView = compose(withProps({}))(() => <h1>Not found</h1>)

export const HomeView = compose(withProps({}))(() => (
  <section>
    <h1>Handbook</h1>
    <a href="/c/acme">Acme</a>
  </section>
))
