import { Effect, Option } from "effect"
import { Props, Reactive, Router, View } from "spar"
import { Author, OneLink, Title, TwoLinks, known } from "./Pieces.ts"
import {
  AuthorQuery,
  CompanyQuery,
  DepartmentQuery,
  DocumentQuery,
  MemberQuery,
  TeamQuery,
} from "./Queries.ts"
import {
  CompanyParams,
  DepartmentParams,
  DocumentParams,
  MemberParams,
  TeamParams,
  companyRoute,
  departmentPage,
  departmentRoute,
  documentPage,
  documentRoute,
  memberPage,
  memberRoute,
  teamPage,
  teamRoute,
} from "./routes.ts"
import { DocumentRegionView, EmptyView, RegionView } from "./Views.tsx"

export const DocumentSegment = View.taking(
  { params: Props.Reactive(DocumentParams) },
  Effect.fnUntraced(function* ({ params }) {
    const found = yield* DocumentQuery.ask(Reactive.map(params, (now) => now.doc))
    const author = yield* AuthorQuery.ask(
      Reactive.map(found.value, (loaded) => Option.fromNullishOr(loaded?.authorId)),
    )

    return {
      title: yield* View.child(Title, {
        text: Reactive.map(found.value, (loaded) => loaded?.title ?? ""),
        ready: Reactive.map(found.value, known),
      }),
      author: yield* View.child(Author, {
        text: Reactive.map(author.value, (loaded) => `Written by ${loaded?.name ?? ""}`),
        ready: Reactive.map(author.value, known),
      }),
    }
  }),
)(DocumentRegionView)

export const MemberSegment = View.taking(
  { params: Props.Reactive(MemberParams) },
  Effect.fnUntraced(function* ({ params }) {
    const router = yield* Router.Router
    const first = yield* params.get
    const found = yield* MemberQuery.ask(Reactive.map(params, (now) => now.member))

    return {
      label: "Member",
      title: yield* View.child(Title, {
        text: Reactive.map(found.value, (loaded) => loaded?.name ?? ""),
        ready: Reactive.map(found.value, known),
      }),
      links: yield* View.child(TwoLinks, {
        link: router.link(documentPage, { ...first, doc: "onboarding" }),
        label: "Onboarding",
        other: router.link(documentPage, { ...first, doc: "travel" }),
        otherLabel: "Travel",
      }),
      inner: yield* Router.outlet({
        routes: [Router.live(documentRoute, DocumentSegment)],
        otherwise: EmptyView,
      }),
    }
  }),
)(RegionView)

export const TeamSegment = View.taking(
  { params: Props.Reactive(TeamParams) },
  Effect.fnUntraced(function* ({ params }) {
    const router = yield* Router.Router
    const first = yield* params.get
    const found = yield* TeamQuery.ask(Reactive.map(params, (now) => now.team))

    return {
      label: "Team",
      title: yield* View.child(Title, {
        text: Reactive.map(found.value, (loaded) => loaded?.name ?? ""),
        ready: Reactive.map(found.value, known),
      }),
      links: yield* View.child(OneLink, {
        link: router.link(memberPage, { ...first, member: "ada" }),
        label: "Ada",
      }),
      inner: yield* Router.outlet({
        routes: [Router.live(memberRoute, MemberSegment)],
        otherwise: EmptyView,
      }),
    }
  }),
)(RegionView)

export const DepartmentSegment = View.taking(
  { params: Props.Reactive(DepartmentParams) },
  Effect.fnUntraced(function* ({ params }) {
    const router = yield* Router.Router
    const first = yield* params.get
    const found = yield* DepartmentQuery.ask(Reactive.map(params, (now) => now.department))

    return {
      label: "Department",
      title: yield* View.child(Title, {
        text: Reactive.map(found.value, (loaded) => loaded?.name ?? ""),
        ready: Reactive.map(found.value, known),
      }),
      links: yield* View.child(OneLink, {
        link: router.link(teamPage, { ...first, team: "core" }),
        label: "Core team",
      }),
      inner: yield* Router.outlet({
        routes: [Router.live(teamRoute, TeamSegment)],
        otherwise: EmptyView,
      }),
    }
  }),
)(RegionView)

export const CompanySegment = View.taking(
  { params: Props.Reactive(CompanyParams) },
  Effect.fnUntraced(function* ({ params }) {
    const router = yield* Router.Router
    const first = yield* params.get
    const found = yield* CompanyQuery.ask(Reactive.map(params, (now) => now.company))

    return {
      label: "Company",
      title: yield* View.child(Title, {
        text: Reactive.map(found.value, (loaded) => loaded?.name ?? ""),
        ready: Reactive.map(found.value, known),
      }),
      links: yield* View.child(OneLink, {
        link: router.link(departmentPage, { ...first, department: "eng" }),
        label: "Engineering",
      }),
      inner: yield* Router.outlet({
        routes: [Router.live(departmentRoute, DepartmentSegment)],
        otherwise: EmptyView,
      }),
    }
  }),
)(RegionView)

export { companyRoute }
