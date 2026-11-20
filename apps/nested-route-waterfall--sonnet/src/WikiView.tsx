import { Schema } from "effect"
import { Props, Router, View } from "spar"

export const HomeView = View.make("HomeView", {}, () => <p>Pick a space.</p>)

export const MissingView = View.make("MissingView", {}, () => <p>Address not found.</p>)

export const RootView = View.make(
  "RootView",
  {
    engineering: Router.Link,
    design: Router.Link,
    page: Props.Element,
  },
  (props) => (
    <div class="app">
      <h1>Team wiki</h1>
      <nav aria-label="Spaces">
        <ul>
          <li>
            <a href={props.engineering.href} onClick={props.engineering.onClick}>
              Engineering
            </a>
          </li>
          <li>
            <a href={props.design.href} onClick={props.design.onClick}>
              Design
            </a>
          </li>
        </ul>
      </nav>
      <main>{props.page}</main>
    </div>
  ),
)

export const RouteHostView = View.make("RouteHostView", { screen: Props.Element }, (props) => (
  <div class="host">{props.screen}</div>
))

export const SpaceLoadingView = View.make("SpaceLoadingView", {}, () => (
  <div role="status">Loading space…</div>
))

export const SpaceMissingView = View.make("SpaceMissingView", {}, () => <p>Space not found</p>)

export const SpaceScreenView = View.make(
  "SpaceScreenView",
  {
    loading: Props.Element,
    missing: Props.Element,
    content: Props.Element,
  },
  (props) => (
    <div class="screen">
      {props.loading}
      {props.missing}
      {props.content}
    </div>
  ),
)

export const SpaceContentView = View.make(
  "SpaceContentView",
  {
    name: Props.Reactive(Schema.String),
    rows: Props.Element,
    area: Props.Element,
  },
  (props) => (
    <div class="space">
      <nav aria-label="Space pages">
        <h2>{props.name}</h2>
        <ul>{props.rows}</ul>
      </nav>
      {props.area}
    </div>
  ),
)

export const CurrentLinkView = View.make(
  "CurrentLinkView",
  { title: Props.Reactive(Schema.String), link: Router.Link },
  (props) => (
    <a href={props.link.href} onClick={props.link.onClick} aria-current="page">
      {props.title}
    </a>
  ),
)

export const PlainLinkView = View.make(
  "PlainLinkView",
  { title: Props.Reactive(Schema.String), link: Router.Link },
  (props) => (
    <a href={props.link.href} onClick={props.link.onClick}>
      {props.title}
    </a>
  ),
)

export const PageRowView = View.make(
  "PageRowView",
  { here: Props.Element, elsewhere: Props.Element },
  (props) => (
    <li>
      {props.here}
      {props.elsewhere}
    </li>
  ),
)

export const PickPageView = View.make("PickPageView", {}, () => (
  <p>Pick a page from the sidebar.</p>
))

export const PageLoadingView = View.make("PageLoadingView", {}, () => (
  <div role="status">Loading page…</div>
))

export const PageMissingView = View.make("PageMissingView", {}, () => <p>Page not found</p>)

export const PageBodyView = View.make(
  "PageBodyView",
  { title: Props.Reactive(Schema.String), body: Props.Reactive(Schema.String) },
  (props) => (
    <article>
      <h2>{props.title}</h2>
      <p>{props.body}</p>
    </article>
  ),
)

export const PageAreaView = View.make(
  "PageAreaView",
  {
    pick: Props.Element,
    loading: Props.Element,
    missing: Props.Element,
    found: Props.Element,
  },
  (props) => (
    <section role="region" aria-label="Page">
      {props.pick}
      {props.loading}
      {props.missing}
      {props.found}
    </section>
  ),
)
