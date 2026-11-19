import { Effect } from "effect"
import { Router, View } from "spar"
import { Crumb } from "./Pieces.ts"
import {
  CompanyParams,
  DepartmentParams,
  DocumentParams,
  MemberParams,
  TeamParams,
  companyPage,
  departmentPage,
  documentPage,
  memberPage,
  teamPage,
} from "./routes.ts"
import { Crumbs1View, Crumbs2View, Crumbs3View, Crumbs4View, Crumbs5View } from "./Views.tsx"

export const Crumbs1 = View.taking(
  CompanyParams.fields,
  Effect.fnUntraced(function* (here) {
    const router = yield* Router.Router

    return {
      c1: yield* View.child(Crumb, {
        link: router.link(companyPage, { company: here.company }),
        label: here.company,
      }),
    }
  }),
)(Crumbs1View)

export const Crumbs2 = View.taking(
  DepartmentParams.fields,
  Effect.fnUntraced(function* (here) {
    const router = yield* Router.Router

    return {
      c1: yield* View.child(Crumb, {
        link: router.link(companyPage, { company: here.company }),
        label: here.company,
      }),
      c2: yield* View.child(Crumb, {
        link: router.link(departmentPage, { company: here.company, department: here.department }),
        label: here.department,
      }),
    }
  }),
)(Crumbs2View)

export const Crumbs3 = View.taking(
  TeamParams.fields,
  Effect.fnUntraced(function* (here) {
    const router = yield* Router.Router

    return {
      c1: yield* View.child(Crumb, {
        link: router.link(companyPage, { company: here.company }),
        label: here.company,
      }),
      c2: yield* View.child(Crumb, {
        link: router.link(departmentPage, { company: here.company, department: here.department }),
        label: here.department,
      }),
      c3: yield* View.child(Crumb, {
        link: router.link(teamPage, {
          company: here.company,
          department: here.department,
          team: here.team,
        }),
        label: here.team,
      }),
    }
  }),
)(Crumbs3View)

export const Crumbs4 = View.taking(
  MemberParams.fields,
  Effect.fnUntraced(function* (here) {
    const router = yield* Router.Router

    return {
      c1: yield* View.child(Crumb, {
        link: router.link(companyPage, { company: here.company }),
        label: here.company,
      }),
      c2: yield* View.child(Crumb, {
        link: router.link(departmentPage, { company: here.company, department: here.department }),
        label: here.department,
      }),
      c3: yield* View.child(Crumb, {
        link: router.link(teamPage, {
          company: here.company,
          department: here.department,
          team: here.team,
        }),
        label: here.team,
      }),
      c4: yield* View.child(Crumb, {
        link: router.link(memberPage, {
          company: here.company,
          department: here.department,
          team: here.team,
          member: here.member,
        }),
        label: here.member,
      }),
    }
  }),
)(Crumbs4View)

export const Crumbs5 = View.taking(
  DocumentParams.fields,
  Effect.fnUntraced(function* (here) {
    const router = yield* Router.Router

    return {
      c1: yield* View.child(Crumb, {
        link: router.link(companyPage, { company: here.company }),
        label: here.company,
      }),
      c2: yield* View.child(Crumb, {
        link: router.link(departmentPage, { company: here.company, department: here.department }),
        label: here.department,
      }),
      c3: yield* View.child(Crumb, {
        link: router.link(teamPage, {
          company: here.company,
          department: here.department,
          team: here.team,
        }),
        label: here.team,
      }),
      c4: yield* View.child(Crumb, {
        link: router.link(memberPage, {
          company: here.company,
          department: here.department,
          team: here.team,
          member: here.member,
        }),
        label: here.member,
      }),
      c5: yield* View.child(Crumb, {
        link: router.link(documentPage, {
          company: here.company,
          department: here.department,
          team: here.team,
          member: here.member,
          doc: here.doc,
        }),
        label: here.doc,
      }),
    }
  }),
)(Crumbs5View)
