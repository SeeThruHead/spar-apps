import { Schema } from "effect"
import { Props, Router, View } from "spar"

export const LinkView = View.make(
  "LinkView",
  { text: Schema.String, link: Router.Link },
  ({ text, link }) => (
    <a
      href={link.href}
      onClick={link.onClick}
      onPointerenter={link.onIntent}
      onFocus={link.onIntent}
    >
      {text}
    </a>
  ),
)

export const CrumbView = View.make(
  "CrumbView",
  { id: Schema.String, link: Router.Link },
  ({ id, link }) => (
    <li>
      <LinkView text={id} link={link} />
    </li>
  ),
)

export const HeadingView = View.make(
  "HeadingView",
  { text: Props.Reactive(Schema.String) },
  ({ text }) => <h2>{text}</h2>,
)

export const LoadingView = View.make("LoadingView", {}, () => <p role="status">Loading</p>)

export const AuthorLoadingView = View.make("AuthorLoadingView", {}, () => (
  <p role="status">Loading author</p>
))

export const WrittenByView = View.make(
  "WrittenByView",
  { name: Props.Reactive(Schema.String) },
  ({ name }) => <p>Written by {name}</p>,
)

export const NotFoundView = View.make("NotFoundView", {}, () => <h1>Not found</h1>)

export const NothingView = View.make("NothingView", {}, () => <span hidden />)

export const NoTrailView = View.make("NoTrailView", {}, () => (
  <nav aria-label="Breadcrumbs">
    <ol />
  </nav>
))

export const CompanyLinksView = View.make(
  "CompanyLinksView",
  { engineering: Router.Link },
  (props) => <LinkView text="Engineering" link={props.engineering} />,
)

export const DepartmentLinksView = View.make(
  "DepartmentLinksView",
  { coreTeam: Router.Link },
  (props) => <LinkView text="Core team" link={props.coreTeam} />,
)

export const TeamLinksView = View.make("TeamLinksView", { ada: Router.Link }, (props) => (
  <LinkView text="Ada" link={props.ada} />
))

export const MemberLinksView = View.make(
  "MemberLinksView",
  { onboarding: Router.Link, travel: Router.Link },
  (props) => (
    <p>
      <LinkView text="Onboarding" link={props.onboarding} />{" "}
      <LinkView text="Travel" link={props.travel} />
    </p>
  ),
)

export const RegionView = View.make(
  "RegionView",
  {
    label: Schema.String,
    title: Props.Element,
    loading: Props.Element,
    links: Props.Element,
    inner: Props.Element,
  },
  (props) => (
    <section role="region" aria-label={props.label}>
      {props.title}
      {props.loading}
      {props.links}
      {props.inner}
    </section>
  ),
)

export const DocumentRegionView = View.make(
  "DocumentRegionView",
  {
    title: Props.Element,
    loading: Props.Element,
    written: Props.Element,
    authorLoading: Props.Element,
  },
  (props) => (
    <section role="region" aria-label="Document">
      {props.title}
      {props.loading}
      {props.written}
      {props.authorLoading}
    </section>
  ),
)

export const CompanyTrailView = View.make(
  "CompanyTrailView",
  { company: Schema.String, companyLink: Router.Link },
  (props) => (
    <nav aria-label="Breadcrumbs">
      <ol>
        <CrumbView id={props.company} link={props.companyLink} />
      </ol>
    </nav>
  ),
)

export const DepartmentTrailView = View.make(
  "DepartmentTrailView",
  {
    company: Schema.String,
    companyLink: Router.Link,
    department: Schema.String,
    departmentLink: Router.Link,
  },
  (props) => (
    <nav aria-label="Breadcrumbs">
      <ol>
        <CrumbView id={props.company} link={props.companyLink} />
        <CrumbView id={props.department} link={props.departmentLink} />
      </ol>
    </nav>
  ),
)

export const TeamTrailView = View.make(
  "TeamTrailView",
  {
    company: Schema.String,
    companyLink: Router.Link,
    department: Schema.String,
    departmentLink: Router.Link,
    team: Schema.String,
    teamLink: Router.Link,
  },
  (props) => (
    <nav aria-label="Breadcrumbs">
      <ol>
        <CrumbView id={props.company} link={props.companyLink} />
        <CrumbView id={props.department} link={props.departmentLink} />
        <CrumbView id={props.team} link={props.teamLink} />
      </ol>
    </nav>
  ),
)

export const MemberTrailView = View.make(
  "MemberTrailView",
  {
    company: Schema.String,
    companyLink: Router.Link,
    department: Schema.String,
    departmentLink: Router.Link,
    team: Schema.String,
    teamLink: Router.Link,
    member: Schema.String,
    memberLink: Router.Link,
  },
  (props) => (
    <nav aria-label="Breadcrumbs">
      <ol>
        <CrumbView id={props.company} link={props.companyLink} />
        <CrumbView id={props.department} link={props.departmentLink} />
        <CrumbView id={props.team} link={props.teamLink} />
        <CrumbView id={props.member} link={props.memberLink} />
      </ol>
    </nav>
  ),
)

export const DocumentTrailView = View.make(
  "DocumentTrailView",
  {
    company: Schema.String,
    companyLink: Router.Link,
    department: Schema.String,
    departmentLink: Router.Link,
    team: Schema.String,
    teamLink: Router.Link,
    member: Schema.String,
    memberLink: Router.Link,
    doc: Schema.String,
    docLink: Router.Link,
  },
  (props) => (
    <nav aria-label="Breadcrumbs">
      <ol>
        <CrumbView id={props.company} link={props.companyLink} />
        <CrumbView id={props.department} link={props.departmentLink} />
        <CrumbView id={props.team} link={props.teamLink} />
        <CrumbView id={props.member} link={props.memberLink} />
        <CrumbView id={props.doc} link={props.docLink} />
      </ol>
    </nav>
  ),
)

export const HomeView = View.make("HomeView", { acme: Router.Link }, (props) => (
  <div>
    <h1>Handbook</h1>
    <LinkView text="Acme" link={props.acme} />
  </div>
))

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
