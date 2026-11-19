import { Schema } from "effect"
import { Props, Router, View } from "spar"

export const ShellView = View.make(
  "ShellView",
  { crumbs: Props.Element, page: Props.Element },
  (props) => (
    <main>
      {props.crumbs}
      {props.page}
    </main>
  ),
)

export const HomeView = View.make("HomeView", { link: Router.Link }, (props) => (
  <section>
    <h1>Handbook</h1>
    <p>
      <a href={props.link.href} onClick={props.link.onClick}>
        Acme
      </a>
    </p>
  </section>
))

export const NotFoundView = View.make("NotFoundView", {}, () => <h1>Not found</h1>)

export const EmptyCrumbsView = View.make("EmptyCrumbsView", {}, () => (
  <nav aria-label="Breadcrumbs" />
))

export const QuietView = View.make("QuietView", {}, () => <span />)

export const HeadingView = View.make("HeadingView", { text: Props.Reactive(Schema.String) }, (props) => (
  <h2>{props.text}</h2>
))

export const StatusView = View.make("StatusView", { text: Schema.String }, (props) => (
  <p role="status" aria-label={props.text}>
    {props.text}
  </p>
))

export const BylineView = View.make("BylineView", { text: Props.Reactive(Schema.String) }, (props) => (
  <p>{props.text}</p>
))

export const RegionView = View.make(
  "RegionView",
  {
    label: Schema.String,
    heading: Props.Element,
    loading: Props.Element,
    linkText: Schema.String,
    link: Router.Link,
    inner: Props.Element,
  },
  (props) => (
    <section role="region" aria-label={props.label}>
      {props.heading}
      {props.loading}
      <p>
        <a href={props.link.href} onClick={props.link.onClick}>
          {props.linkText}
        </a>
      </p>
      {props.inner}
    </section>
  ),
)

export const MemberRegionView = View.make(
  "MemberRegionView",
  {
    label: Schema.String,
    heading: Props.Element,
    loading: Props.Element,
    onboarding: Router.Link,
    travel: Router.Link,
    inner: Props.Element,
  },
  (props) => (
    <section role="region" aria-label={props.label}>
      {props.heading}
      {props.loading}
      <p>
        <a href={props.onboarding.href} onClick={props.onboarding.onClick}>
          Onboarding
        </a>{" "}
        <a href={props.travel.href} onClick={props.travel.onClick}>
          Travel
        </a>
      </p>
      {props.inner}
    </section>
  ),
)

export const DocumentRegionView = View.make(
  "DocumentRegionView",
  {
    label: Schema.String,
    heading: Props.Element,
    loading: Props.Element,
    byline: Props.Element,
    loadingAuthor: Props.Element,
  },
  (props) => (
    <section role="region" aria-label={props.label}>
      {props.heading}
      {props.loading}
      {props.byline}
      {props.loadingAuthor}
    </section>
  ),
)

export const CrumbView = View.make(
  "CrumbView",
  { text: Schema.String, link: Router.Link },
  (props) => (
    <li>
      <a href={props.link.href} onClick={props.link.onClick}>
        {props.text}
      </a>
    </li>
  ),
)

export const CrumbsOneView = View.make("CrumbsOneView", { first: Props.Element }, (props) => (
  <nav aria-label="Breadcrumbs">
    <ol>{props.first}</ol>
  </nav>
))

export const CrumbsTwoView = View.make(
  "CrumbsTwoView",
  { first: Props.Element, second: Props.Element },
  (props) => (
    <nav aria-label="Breadcrumbs">
      <ol>
        {props.first}
        {props.second}
      </ol>
    </nav>
  ),
)

export const CrumbsThreeView = View.make(
  "CrumbsThreeView",
  { first: Props.Element, second: Props.Element, third: Props.Element },
  (props) => (
    <nav aria-label="Breadcrumbs">
      <ol>
        {props.first}
        {props.second}
        {props.third}
      </ol>
    </nav>
  ),
)

export const CrumbsFourView = View.make(
  "CrumbsFourView",
  {
    first: Props.Element,
    second: Props.Element,
    third: Props.Element,
    fourth: Props.Element,
  },
  (props) => (
    <nav aria-label="Breadcrumbs">
      <ol>
        {props.first}
        {props.second}
        {props.third}
        {props.fourth}
      </ol>
    </nav>
  ),
)

export const CrumbsFiveView = View.make(
  "CrumbsFiveView",
  {
    first: Props.Element,
    second: Props.Element,
    third: Props.Element,
    fourth: Props.Element,
    fifth: Props.Element,
  },
  (props) => (
    <nav aria-label="Breadcrumbs">
      <ol>
        {props.first}
        {props.second}
        {props.third}
        {props.fourth}
        {props.fifth}
      </ol>
    </nav>
  ),
)
