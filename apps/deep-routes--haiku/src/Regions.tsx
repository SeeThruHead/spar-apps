import { Effect, Option, Schema } from "effect"
import {
  Props,
  Reactive,
  Router,
  Show,
  View,
  compose,
  withEffectProps,
  withHandlers,
  withProps,
  withQuery,
} from "spar"
import {
  AuthorQuery,
  CompanyQuery,
  DepartmentQuery,
  DocumentQuery,
  MemberQuery,
  TeamQuery,
} from "./queries.ts"
import {
  Company,
  Department,
  Doc,
  Member,
  Team,
  departmentLayout,
  departmentLeaf,
  docLeaf,
  memberLayout,
  memberLeaf,
  teamLayout,
  teamLeaf,
} from "./routes.ts"
import { pendingOf, textIn, valueIn } from "./status.ts"

export const Blank = View.make("Blank", {}, () => <span />)

export const NotFoundView = View.make("NotFound", {}, () => <h1>Not found</h1>)

const leafInner = () =>
  Effect.map(Router.outlet({ routes: [], otherwise: Blank }), (inner) => ({ inner }))

const DocumentView = View.make(
  "Document",
  {
    busy: Props.Reactive(Schema.Boolean),
    ready: Props.Reactive(Schema.Boolean),
    title: Props.Reactive(Schema.String),
    authorBusy: Props.Reactive(Schema.Boolean),
    authorReady: Props.Reactive(Schema.Boolean),
    byline: Props.Reactive(Schema.String),
  },
  (props) => (
    <section role="region" aria-label="Document">
      <Show when={props.busy}>
        <output aria-label="Loading">Loading</output>
      </Show>
      <Show when={props.ready}>
        <h2>{props.title}</h2>
      </Show>
      <Show when={props.authorBusy}>
        <output aria-label="Loading author">Loading author</output>
      </Show>
      <Show when={props.authorReady}>
        <p>{props.byline}</p>
      </Show>
    </section>
  ),
)

const DocumentBase = compose(
  withProps({ params: Props.Reactive(Doc) }),
  withQuery("doc", DocumentQuery, (props) => Reactive.map(props.params, (now) => now.doc)),
  withHandlers((props) => ({
    busy: Reactive.map(props.doc.result, (now) => pendingOf(now)),
    ready: Reactive.map(props.doc.result, (now) => !pendingOf(now)),
    title: Reactive.map(props.doc.result, (now) => textIn(now, (value) => value.title)),
  })),
  withQuery("author", AuthorQuery, (props) =>
    Reactive.map(props.doc.result, (now) => Option.fromNullishOr(valueIn(now)?.authorId)),
  ),
  withHandlers((props) => ({
    authorBusy: Reactive.map(props.author.result, (now) => pendingOf(now)),
    authorReady: Reactive.map(props.author.result, (now) => !pendingOf(now)),
    byline: Reactive.map(props.author.result, (now) =>
      textIn(now, (value) => `Written by ${value.name}`),
    ),
  })),
)

export const DocumentSegment = compose(DocumentBase)(DocumentView)

const memberInner = () =>
  Effect.map(
    Router.outlet({ routes: [Router.live(docLeaf, DocumentSegment)], otherwise: NotFoundView }),
    (inner) => ({ inner }),
  )

const memberLinks = Effect.fnUntraced(function* (props: {
  readonly params: Reactive.Reactive<typeof Member.Type>
}) {
  const router = yield* Router.Router
  const now = yield* props.params.get
  return {
    onboarding: router.link(docLeaf, { ...now, doc: "onboarding" }),
    travel: router.link(docLeaf, { ...now, doc: "travel" }),
  }
})

const MemberView = View.make(
  "Member",
  {
    busy: Props.Reactive(Schema.Boolean),
    ready: Props.Reactive(Schema.Boolean),
    title: Props.Reactive(Schema.String),
    onboarding: Router.Link,
    travel: Router.Link,
    inner: Props.Element,
  },
  (props) => (
    <section role="region" aria-label="Member">
      <Show when={props.busy}>
        <output aria-label="Loading">Loading</output>
      </Show>
      <Show when={props.ready}>
        <h2>{props.title}</h2>
      </Show>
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

const MemberBase = compose(
  withProps({ params: Props.Reactive(Member) }),
  withQuery("member", MemberQuery, (props) => Reactive.map(props.params, (now) => now.member)),
  withHandlers((props) => ({
    busy: Reactive.map(props.member.result, (now) => pendingOf(now)),
    ready: Reactive.map(props.member.result, (now) => !pendingOf(now)),
    title: Reactive.map(props.member.result, (now) => textIn(now, (value) => value.name)),
  })),
  withEffectProps(memberLinks),
)

export const MemberLeaf = compose(MemberBase, leafInner)(MemberView)

export const MemberLayout = compose(MemberBase, memberInner)(MemberView)

const teamInner = () =>
  Effect.map(
    Router.outlet({
      routes: [Router.live(memberLeaf, MemberLeaf), Router.live(memberLayout, MemberLayout)],
      otherwise: NotFoundView,
    }),
    (inner) => ({ inner }),
  )

const teamLinks = Effect.fnUntraced(function* (props: {
  readonly params: Reactive.Reactive<typeof Team.Type>
}) {
  const router = yield* Router.Router
  const now = yield* props.params.get
  return { next: router.link(memberLeaf, { ...now, member: "ada" }) }
})

const TeamView = View.make(
  "Team",
  {
    busy: Props.Reactive(Schema.Boolean),
    ready: Props.Reactive(Schema.Boolean),
    title: Props.Reactive(Schema.String),
    next: Router.Link,
    inner: Props.Element,
  },
  (props) => (
    <section role="region" aria-label="Team">
      <Show when={props.busy}>
        <output aria-label="Loading">Loading</output>
      </Show>
      <Show when={props.ready}>
        <h2>{props.title}</h2>
      </Show>
      <p>
        <a href={props.next.href} onClick={props.next.onClick}>
          Ada
        </a>
      </p>
      {props.inner}
    </section>
  ),
)

const TeamBase = compose(
  withProps({ params: Props.Reactive(Team) }),
  withQuery("team", TeamQuery, (props) => Reactive.map(props.params, (now) => now.team)),
  withHandlers((props) => ({
    busy: Reactive.map(props.team.result, (now) => pendingOf(now)),
    ready: Reactive.map(props.team.result, (now) => !pendingOf(now)),
    title: Reactive.map(props.team.result, (now) => textIn(now, (value) => value.name)),
  })),
  withEffectProps(teamLinks),
)

export const TeamLeaf = compose(TeamBase, leafInner)(TeamView)

export const TeamLayout = compose(TeamBase, teamInner)(TeamView)

const departmentInner = () =>
  Effect.map(
    Router.outlet({
      routes: [
        Router.live(teamLeaf, TeamLeaf),
        Router.live(teamLayout, TeamLayout),
      ],
      otherwise: NotFoundView,
    }),
    (inner) => ({ inner }),
  )

const departmentLinks = Effect.fnUntraced(function* (props: {
  readonly params: Reactive.Reactive<typeof Department.Type>
}) {
  const router = yield* Router.Router
  const now = yield* props.params.get
  return { next: router.link(teamLeaf, { ...now, team: "core" }) }
})

const DepartmentView = View.make(
  "Department",
  {
    busy: Props.Reactive(Schema.Boolean),
    ready: Props.Reactive(Schema.Boolean),
    title: Props.Reactive(Schema.String),
    next: Router.Link,
    inner: Props.Element,
  },
  (props) => (
    <section role="region" aria-label="Department">
      <Show when={props.busy}>
        <output aria-label="Loading">Loading</output>
      </Show>
      <Show when={props.ready}>
        <h2>{props.title}</h2>
      </Show>
      <p>
        <a href={props.next.href} onClick={props.next.onClick}>
          Core team
        </a>
      </p>
      {props.inner}
    </section>
  ),
)

const DepartmentBase = compose(
  withProps({ params: Props.Reactive(Department) }),
  withQuery("department", DepartmentQuery, (props) =>
    Reactive.map(props.params, (now) => now.department),
  ),
  withHandlers((props) => ({
    busy: Reactive.map(props.department.result, (now) => pendingOf(now)),
    ready: Reactive.map(props.department.result, (now) => !pendingOf(now)),
    title: Reactive.map(props.department.result, (now) => textIn(now, (value) => value.name)),
  })),
  withEffectProps(departmentLinks),
)

export const DepartmentLeaf = compose(DepartmentBase, leafInner)(DepartmentView)

export const DepartmentLayout = compose(DepartmentBase, departmentInner)(DepartmentView)

const companyInner = () =>
  Effect.map(
    Router.outlet({
      routes: [
        Router.live(departmentLeaf, DepartmentLeaf),
        Router.live(departmentLayout, DepartmentLayout),
      ],
      otherwise: NotFoundView,
    }),
    (inner) => ({ inner }),
  )

const companyLinks = Effect.fnUntraced(function* (props: {
  readonly params: Reactive.Reactive<typeof Company.Type>
}) {
  const router = yield* Router.Router
  const now = yield* props.params.get
  return { next: router.link(departmentLeaf, { ...now, department: "eng" }) }
})

const CompanyView = View.make(
  "Company",
  {
    busy: Props.Reactive(Schema.Boolean),
    ready: Props.Reactive(Schema.Boolean),
    title: Props.Reactive(Schema.String),
    next: Router.Link,
    inner: Props.Element,
  },
  (props) => (
    <section role="region" aria-label="Company">
      <Show when={props.busy}>
        <output aria-label="Loading">Loading</output>
      </Show>
      <Show when={props.ready}>
        <h2>{props.title}</h2>
      </Show>
      <p>
        <a href={props.next.href} onClick={props.next.onClick}>
          Engineering
        </a>
      </p>
      {props.inner}
    </section>
  ),
)

const CompanyBase = compose(
  withProps({ params: Props.Reactive(Company) }),
  withQuery("company", CompanyQuery, (props) => Reactive.map(props.params, (now) => now.company)),
  withHandlers((props) => ({
    busy: Reactive.map(props.company.result, (now) => pendingOf(now)),
    ready: Reactive.map(props.company.result, (now) => !pendingOf(now)),
    title: Reactive.map(props.company.result, (now) => textIn(now, (value) => value.name)),
  })),
  withEffectProps(companyLinks),
)

export const CompanyLeaf = compose(CompanyBase, leafInner)(CompanyView)

export const CompanyLayout = compose(CompanyBase, companyInner)(CompanyView)
