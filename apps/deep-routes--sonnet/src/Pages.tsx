import { Effect, Option } from "effect"
import { Props, Reactive, Router, Show, compose, withProps, withQuery } from "spar"
import type { Query, View } from "spar"
import type { Doc as DocData, Named, ServerUnreachable } from "./api.ts"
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
  companyLinks,
  departmentExact,
  departmentLinks,
  departmentRoute,
  docRoute,
  memberExact,
  memberLinks,
  memberRoute,
  teamExact,
  teamLinks,
  teamRoute,
} from "./routes.ts"
import type { LinkItem } from "./routes.ts"
import { EmptyView, Region } from "./Views.tsx"

const nameOf = (found: Named | null): string => found?.name ?? ""

type Asked<R> = {
  readonly ask: (
    input: Query.Input<string>,
  ) => Effect.Effect<Query.Handle<Named, ServerUnreachable>, never, R>
}

const withLevel =
  <Params, R>(
    label: string,
    query: Asked<R>,
    pick: (params: Params) => string,
    links: (params: Params) => ReadonlyArray<LinkItem>,
  ) =>
  (props: { readonly params: Reactive.Reactive<Params> }) =>
    Effect.map(query.ask(Reactive.map(props.params, pick)), (handle) => ({
      label,
      heading: Reactive.map(handle.value, nameOf),
      ready: Reactive.map(handle.value, (found) => found !== null),
      waiting: Reactive.map(handle.value, (found) => found === null),
      links: Reactive.map(props.params, links),
    }))

const withInner =
  <Params, Path extends string, R>(
    route: Router.Route<Params, Path>,
    page: View.Component<{ readonly params: Reactive.Reactive<Params> }, never, R>,
  ) =>
  () =>
    Effect.map(
      Router.outlet({ routes: [Router.live(route, page)], otherwise: EmptyView }),
      (inner) => ({ inner }),
    )

const withInnerOrExact =
  <Params, Path extends string, ExactPath extends string, R>(
    route: Router.Route<Params, Path>,
    exact: Router.Route<Params, ExactPath>,
    page: View.Component<{ readonly params: Reactive.Reactive<Params> }, never, R>,
  ) =>
  () =>
    Effect.map(
      Router.outlet({
        routes: [Router.live(route, page), Router.live(exact, page)],
        otherwise: EmptyView,
      }),
      (inner) => ({ inner }),
    )

const withDocument = (props: {
  readonly doc: Query.Handle<DocData, ServerUnreachable>
  readonly author: Query.Handle<Named, ServerUnreachable>
}) =>
  Effect.succeed({
    title: Reactive.map(props.doc.value, (found) => found?.title ?? ""),
    ready: Reactive.map(props.doc.value, (found) => found !== null),
    waiting: Reactive.map(props.doc.value, (found) => found === null),
    writtenBy: Reactive.map(props.author.value, (found) => `Written by ${found?.name ?? ""}`),
    authorReady: Reactive.map(props.author.value, (found) => found !== null),
    authorWaiting: Reactive.map(props.author.value, (found) => found === null),
  })

export const DocPage = compose(
  withProps({ params: Props.Reactive(Doc) }),
  withQuery("doc", DocumentQuery, (props) => Reactive.map(props.params, (now) => now.doc)),
  withQuery("author", AuthorQuery, (props) =>
    Reactive.map(props.doc.value, (found) => Option.fromNullishOr(found?.authorId)),
  ),
  withDocument,
)((props) => (
  <section aria-label="Document">
    <Show when={props.ready}>
      <h2>{props.title}</h2>
    </Show>
    <Show when={props.waiting}>
      <p role="status">Loading</p>
    </Show>
    <Show when={props.authorReady}>
      <p>{props.writtenBy}</p>
    </Show>
    <Show when={props.authorWaiting}>
      <p role="status">Loading author</p>
    </Show>
  </section>
))

export const MemberPage = compose(
  withProps({ params: Props.Reactive(Member) }),
  withLevel(
    "Member",
    MemberQuery,
    (now: typeof Member.Type) => now.member,
    memberLinks,
  ),
  withInner(docRoute, DocPage),
)((props) => (
  <Region
    label={props.label}
    heading={props.heading}
    ready={props.ready}
    waiting={props.waiting}
    links={props.links}
    inner={props.inner}
  />
))

export const TeamPage = compose(
  withProps({ params: Props.Reactive(Team) }),
  withLevel("Team", TeamQuery, (now: typeof Team.Type) => now.team, teamLinks),
  withInnerOrExact(memberRoute, memberExact, MemberPage),
)((props) => (
  <Region
    label={props.label}
    heading={props.heading}
    ready={props.ready}
    waiting={props.waiting}
    links={props.links}
    inner={props.inner}
  />
))

export const DepartmentPage = compose(
  withProps({ params: Props.Reactive(Department) }),
  withLevel(
    "Department",
    DepartmentQuery,
    (now: typeof Department.Type) => now.department,
    departmentLinks,
  ),
  withInnerOrExact(teamRoute, teamExact, TeamPage),
)((props) => (
  <Region
    label={props.label}
    heading={props.heading}
    ready={props.ready}
    waiting={props.waiting}
    links={props.links}
    inner={props.inner}
  />
))

export const CompanyPage = compose(
  withProps({ params: Props.Reactive(Company) }),
  withLevel("Company", CompanyQuery, (now: typeof Company.Type) => now.company, companyLinks),
  withInnerOrExact(departmentRoute, departmentExact, DepartmentPage),
)((props) => (
  <Region
    label={props.label}
    heading={props.heading}
    ready={props.ready}
    waiting={props.waiting}
    links={props.links}
    inner={props.inner}
  />
))
