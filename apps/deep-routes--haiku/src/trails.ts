import { Effect } from "effect"
import { Router, View } from "spar"
import {
  CompanyParams,
  DepartmentParams,
  DocumentParams,
  MemberParams,
  TeamParams,
  companyPath,
  departmentPath,
  documentPath,
  memberPath,
  teamPath,
} from "./routes.ts"
import {
  CompanyTrailView,
  DepartmentTrailView,
  DocumentTrailView,
  MemberTrailView,
  TeamTrailView,
} from "./views.tsx"

export const CompanyTrail = View.taking(
  CompanyParams.fields,
  Effect.fnUntraced(function* (now) {
    const router = yield* Router.Router

    return {
      company: now.company,
      companyLink: router.link(companyPath, { company: now.company }),
    }
  }),
)(CompanyTrailView)

export const DepartmentTrail = View.taking(
  DepartmentParams.fields,
  Effect.fnUntraced(function* (now) {
    const router = yield* Router.Router

    return {
      company: now.company,
      companyLink: router.link(companyPath, { company: now.company }),
      department: now.department,
      departmentLink: router.link(departmentPath, {
        company: now.company,
        department: now.department,
      }),
    }
  }),
)(DepartmentTrailView)

export const TeamTrail = View.taking(
  TeamParams.fields,
  Effect.fnUntraced(function* (now) {
    const router = yield* Router.Router

    return {
      company: now.company,
      companyLink: router.link(companyPath, { company: now.company }),
      department: now.department,
      departmentLink: router.link(departmentPath, {
        company: now.company,
        department: now.department,
      }),
      team: now.team,
      teamLink: router.link(teamPath, {
        company: now.company,
        department: now.department,
        team: now.team,
      }),
    }
  }),
)(TeamTrailView)

export const MemberTrail = View.taking(
  MemberParams.fields,
  Effect.fnUntraced(function* (now) {
    const router = yield* Router.Router

    return {
      company: now.company,
      companyLink: router.link(companyPath, { company: now.company }),
      department: now.department,
      departmentLink: router.link(departmentPath, {
        company: now.company,
        department: now.department,
      }),
      team: now.team,
      teamLink: router.link(teamPath, {
        company: now.company,
        department: now.department,
        team: now.team,
      }),
      member: now.member,
      memberLink: router.link(memberPath, {
        company: now.company,
        department: now.department,
        team: now.team,
        member: now.member,
      }),
    }
  }),
)(MemberTrailView)

export const DocumentTrail = View.taking(
  DocumentParams.fields,
  Effect.fnUntraced(function* (now) {
    const router = yield* Router.Router

    return {
      company: now.company,
      companyLink: router.link(companyPath, { company: now.company }),
      department: now.department,
      departmentLink: router.link(departmentPath, {
        company: now.company,
        department: now.department,
      }),
      team: now.team,
      teamLink: router.link(teamPath, {
        company: now.company,
        department: now.department,
        team: now.team,
      }),
      member: now.member,
      memberLink: router.link(memberPath, {
        company: now.company,
        department: now.department,
        team: now.team,
        member: now.member,
      }),
      doc: now.doc,
      docLink: router.link(documentPath, {
        company: now.company,
        department: now.department,
        team: now.team,
        member: now.member,
        doc: now.doc,
      }),
    }
  }),
)(DocumentTrailView)
