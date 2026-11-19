import { Effect, Schema } from "effect"
import { Router, View } from "spar"
import { companyPage, departmentPage, docPage, memberPage, teamPage } from "./routes.ts"
import {
  CrumbView,
  CrumbsFiveView,
  CrumbsFourView,
  CrumbsOneView,
  CrumbsThreeView,
  CrumbsTwoView,
} from "./views.tsx"

const Crumb = View.taking({ text: Schema.String, link: Router.Link }, ({ text, link }) =>
  Effect.succeed({ text, link }),
)(CrumbView)

export const CrumbsOne = View.taking(
  { company: Schema.String },
  Effect.fnUntraced(function* (here) {
    const router = yield* Router.Router

    return {
      first: yield* View.child(Crumb, {
        text: here.company,
        link: router.link(companyPage, { company: here.company }),
      }),
    }
  }),
)(CrumbsOneView)

export const CrumbsTwo = View.taking(
  { company: Schema.String, department: Schema.String },
  Effect.fnUntraced(function* (here) {
    const router = yield* Router.Router

    return {
      first: yield* View.child(Crumb, {
        text: here.company,
        link: router.link(companyPage, { company: here.company }),
      }),
      second: yield* View.child(Crumb, {
        text: here.department,
        link: router.link(departmentPage, here),
      }),
    }
  }),
)(CrumbsTwoView)

export const CrumbsThree = View.taking(
  { company: Schema.String, department: Schema.String, team: Schema.String },
  Effect.fnUntraced(function* (here) {
    const router = yield* Router.Router

    return {
      first: yield* View.child(Crumb, {
        text: here.company,
        link: router.link(companyPage, { company: here.company }),
      }),
      second: yield* View.child(Crumb, {
        text: here.department,
        link: router.link(departmentPage, { company: here.company, department: here.department }),
      }),
      third: yield* View.child(Crumb, {
        text: here.team,
        link: router.link(teamPage, here),
      }),
    }
  }),
)(CrumbsThreeView)

export const CrumbsFour = View.taking(
  {
    company: Schema.String,
    department: Schema.String,
    team: Schema.String,
    member: Schema.String,
  },
  Effect.fnUntraced(function* (here) {
    const router = yield* Router.Router

    return {
      first: yield* View.child(Crumb, {
        text: here.company,
        link: router.link(companyPage, { company: here.company }),
      }),
      second: yield* View.child(Crumb, {
        text: here.department,
        link: router.link(departmentPage, { company: here.company, department: here.department }),
      }),
      third: yield* View.child(Crumb, {
        text: here.team,
        link: router.link(teamPage, {
          company: here.company,
          department: here.department,
          team: here.team,
        }),
      }),
      fourth: yield* View.child(Crumb, {
        text: here.member,
        link: router.link(memberPage, here),
      }),
    }
  }),
)(CrumbsFourView)

export const CrumbsFive = View.taking(
  {
    company: Schema.String,
    department: Schema.String,
    team: Schema.String,
    member: Schema.String,
    doc: Schema.String,
  },
  Effect.fnUntraced(function* (here) {
    const router = yield* Router.Router

    return {
      first: yield* View.child(Crumb, {
        text: here.company,
        link: router.link(companyPage, { company: here.company }),
      }),
      second: yield* View.child(Crumb, {
        text: here.department,
        link: router.link(departmentPage, { company: here.company, department: here.department }),
      }),
      third: yield* View.child(Crumb, {
        text: here.team,
        link: router.link(teamPage, {
          company: here.company,
          department: here.department,
          team: here.team,
        }),
      }),
      fourth: yield* View.child(Crumb, {
        text: here.member,
        link: router.link(memberPage, {
          company: here.company,
          department: here.department,
          team: here.team,
          member: here.member,
        }),
      }),
      fifth: yield* View.child(Crumb, {
        text: here.doc,
        link: router.link(docPage, here),
      }),
    }
  }),
)(CrumbsFiveView)
