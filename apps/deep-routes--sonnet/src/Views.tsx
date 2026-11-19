import { Schema } from "effect"
import { Props, Router, View } from "spar"

export const StatusView = View.make(
  "StatusView",
  { label: Schema.String },
  ({ label }) => <p role="status">{label}</p>,
)

export const HeadingView = View.make(
  "HeadingView",
  { text: Props.Reactive(Schema.String) },
  ({ text }) => <h2>{text}</h2>,
)

export const WrittenByView = View.make(
  "WrittenByView",
  { text: Props.Reactive(Schema.String) },
  ({ text }) => <p>{text}</p>,
)

export const TitleView = View.make(
  "TitleView",
  { waiting: Props.Element, heading: Props.Element },
  ({ waiting, heading }) => (
    <div class="title">
      {waiting}
      {heading}
    </div>
  ),
)

export const AuthorView = View.make(
  "AuthorView",
  { waiting: Props.Element, written: Props.Element },
  ({ waiting, written }) => (
    <div class="author">
      {waiting}
      {written}
    </div>
  ),
)

export const OneLinkView = View.make(
  "OneLinkView",
  { link: Router.Link, label: Schema.String },
  ({ link, label }) => (
    <ul class="links">
      <li>
        <a href={link.href} onClick={link.onClick}>
          {label}
        </a>
      </li>
    </ul>
  ),
)

export const TwoLinksView = View.make(
  "TwoLinksView",
  {
    link: Router.Link,
    label: Schema.String,
    other: Router.Link,
    otherLabel: Schema.String,
  },
  ({ link, label, other, otherLabel }) => (
    <ul class="links">
      <li>
        <a href={link.href} onClick={link.onClick}>
          {label}
        </a>
      </li>
      <li>
        <a href={other.href} onClick={other.onClick}>
          {otherLabel}
        </a>
      </li>
    </ul>
  ),
)

export const CrumbView = View.make(
  "CrumbView",
  { link: Router.Link, label: Schema.String },
  ({ link, label }) => (
    <li>
      <a href={link.href} onClick={link.onClick}>
        {label}
      </a>
    </li>
  ),
)

export const Crumbs1View = View.make("Crumbs1View", { c1: Props.Element }, ({ c1 }) => (
  <nav aria-label="Breadcrumbs">
    <ol>{c1}</ol>
  </nav>
))

export const Crumbs2View = View.make(
  "Crumbs2View",
  { c1: Props.Element, c2: Props.Element },
  ({ c1, c2 }) => (
    <nav aria-label="Breadcrumbs">
      <ol>
        {c1}
        {c2}
      </ol>
    </nav>
  ),
)

export const Crumbs3View = View.make(
  "Crumbs3View",
  { c1: Props.Element, c2: Props.Element, c3: Props.Element },
  ({ c1, c2, c3 }) => (
    <nav aria-label="Breadcrumbs">
      <ol>
        {c1}
        {c2}
        {c3}
      </ol>
    </nav>
  ),
)

export const Crumbs4View = View.make(
  "Crumbs4View",
  { c1: Props.Element, c2: Props.Element, c3: Props.Element, c4: Props.Element },
  ({ c1, c2, c3, c4 }) => (
    <nav aria-label="Breadcrumbs">
      <ol>
        {c1}
        {c2}
        {c3}
        {c4}
      </ol>
    </nav>
  ),
)

export const Crumbs5View = View.make(
  "Crumbs5View",
  {
    c1: Props.Element,
    c2: Props.Element,
    c3: Props.Element,
    c4: Props.Element,
    c5: Props.Element,
  },
  ({ c1, c2, c3, c4, c5 }) => (
    <nav aria-label="Breadcrumbs">
      <ol>
        {c1}
        {c2}
        {c3}
        {c4}
        {c5}
      </ol>
    </nav>
  ),
)

export const RegionView = View.make(
  "RegionView",
  {
    label: Schema.String,
    title: Props.Element,
    links: Props.Element,
    inner: Props.Element,
  },
  ({ label, title, links, inner }) => (
    <section class="region" aria-label={label}>
      {title}
      {links}
      {inner}
    </section>
  ),
)

export const DocumentRegionView = View.make(
  "DocumentRegionView",
  { title: Props.Element, author: Props.Element },
  ({ title, author }) => (
    <section class="region" aria-label="Document">
      {title}
      {author}
    </section>
  ),
)

export const HomeView = View.make("HomeView", { acme: Router.Link }, ({ acme }) => (
  <section class="home">
    <h1>Handbook</h1>
    <a href={acme.href} onClick={acme.onClick}>
      Acme
    </a>
  </section>
))

export const MissingView = View.make("MissingView", {}, () => (
  <section class="missing">
    <h1>Not found</h1>
  </section>
))

export const EmptyView = View.make("EmptyView", {}, () => <div hidden></div>)

export const ShellView = View.make(
  "ShellView",
  { crumbs: Props.Element, page: Props.Element },
  ({ crumbs, page }) => (
    <div class="app">
      <header>{crumbs}</header>
      <main>{page}</main>
    </div>
  ),
)
