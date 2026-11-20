import { Schema } from "effect"
import { Props, Router, View } from "spar"

export const RootView = View.make(
  "RootView",
  {
    engineering: Router.Link,
    design: Router.Link,
    page: Props.Element,
  },
  (props) => (
    <div>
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
      {props.page}
    </div>
  ),
)

export const HomeView = View.make("HomeView", {}, () => <p>Pick a space.</p>)

export const MissingView = View.make("MissingView", {}, () => <p>Nothing is at this address.</p>)

export const FrameView = View.make(
  "FrameView",
  {
    screen: Props.Element,
  },
  (props) => <div>{props.screen}</div>,
)

export const ScreenView = View.make(
  "ScreenView",
  {
    loading: Props.Element,
    missing: Props.Element,
    ready: Props.Element,
  },
  (props) => (
    <div>
      {props.loading}
      {props.missing}
      {props.ready}
    </div>
  ),
)

export const LoadingSpaceView = View.make("LoadingSpaceView", {}, () => (
  <p role="status">Loading space…</p>
))

export const SpaceMissingView = View.make("SpaceMissingView", {}, () => <p>Space not found</p>)

export const ReadyView = View.make(
  "ReadyView",
  {
    name: Props.Reactive(Schema.String),
    rows: Props.Element,
    pick: Props.Element,
    loading: Props.Element,
    missing: Props.Element,
    shown: Props.Element,
  },
  (props) => (
    <div>
      <nav aria-label="Space pages">
        <h2>{props.name}</h2>
        <ul>{props.rows}</ul>
      </nav>
      <section role="region" aria-label="Page">
        {props.pick}
        {props.loading}
        {props.missing}
        {props.shown}
      </section>
    </div>
  ),
)

export const PageRowView = View.make(
  "PageRowView",
  {
    plain: Props.Element,
    marked: Props.Element,
  },
  (props) => (
    <li>
      {props.plain}
      {props.marked}
    </li>
  ),
)

export const PlainPageLinkView = View.make(
  "PlainPageLinkView",
  {
    title: Props.Reactive(Schema.String),
    link: Router.Link,
  },
  (props) => (
    <a href={props.link.href} onClick={props.link.onClick}>
      {props.title}
    </a>
  ),
)

export const CurrentPageLinkView = View.make(
  "CurrentPageLinkView",
  {
    title: Props.Reactive(Schema.String),
    link: Router.Link,
  },
  (props) => (
    <a href={props.link.href} onClick={props.link.onClick} aria-current="page">
      {props.title}
    </a>
  ),
)

export const PickView = View.make("PickView", {}, () => <p>Pick a page from the sidebar.</p>)

export const PageLoadingView = View.make("PageLoadingView", {}, () => (
  <p role="status">Loading page…</p>
))

export const PageMissingView = View.make("PageMissingView", {}, () => <p>Page not found</p>)

export const PageContentView = View.make(
  "PageContentView",
  {
    title: Props.Reactive(Schema.String),
    body: Props.Reactive(Schema.String),
  },
  (props) => (
    <div>
      <h2>{props.title}</h2>
      <p>{props.body}</p>
    </div>
  ),
)
