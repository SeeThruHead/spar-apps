import { Schema } from "effect"
import { Router } from "spar"

export const Company = Schema.Struct({ company: Schema.String })

export const Department = Schema.Struct({ ...Company.fields, department: Schema.String })

export const Team = Schema.Struct({ ...Department.fields, team: Schema.String })

export const Member = Schema.Struct({ ...Team.fields, member: Schema.String })

export const Doc = Schema.Struct({ ...Member.fields, doc: Schema.String })

export const home = Router.route("/")

export const companyRoute = Router.route("/c/:company/*", Company)

export const departmentRoute = Router.under(companyRoute, "/d/:department/*", Department)

export const teamRoute = Router.under(departmentRoute, "/t/:team/*", Team)

export const memberRoute = Router.under(teamRoute, "/m/:member/*", Member)

export const docRoute = Router.under(memberRoute, "/doc/:doc", Doc)

export const companyExact = Router.route("/c/:company", Company)

export const departmentExact = Router.route("/c/:company/d/:department", Department)

export const teamExact = Router.route("/c/:company/d/:department/t/:team", Team)

export const memberExact = Router.route("/c/:company/d/:department/t/:team/m/:member", Member)

export const docExact = Router.route("/c/:company/d/:department/t/:team/m/:member/doc/:doc", Doc)

export type LinkItem = { readonly text: string; readonly href: string }

export const LinkItem = Schema.Struct({ text: Schema.String, href: Schema.String })

const company = (params: typeof Company.Type): LinkItem => ({
  text: params.company,
  href: `/c/${params.company}`,
})

const department = (params: typeof Department.Type): LinkItem => ({
  text: params.department,
  href: `${company(params).href}/d/${params.department}`,
})

const team = (params: typeof Team.Type): LinkItem => ({
  text: params.team,
  href: `${department(params).href}/t/${params.team}`,
})

const member = (params: typeof Member.Type): LinkItem => ({
  text: params.member,
  href: `${team(params).href}/m/${params.member}`,
})

const doc = (params: typeof Doc.Type): LinkItem => ({
  text: params.doc,
  href: `${member(params).href}/doc/${params.doc}`,
})

export const companyCrumbs = (params: typeof Company.Type): ReadonlyArray<LinkItem> => [
  company(params),
]

export const departmentCrumbs = (params: typeof Department.Type): ReadonlyArray<LinkItem> => [
  company(params),
  department(params),
]

export const teamCrumbs = (params: typeof Team.Type): ReadonlyArray<LinkItem> => [
  company(params),
  department(params),
  team(params),
]

export const memberCrumbs = (params: typeof Member.Type): ReadonlyArray<LinkItem> => [
  company(params),
  department(params),
  team(params),
  member(params),
]

export const docCrumbs = (params: typeof Doc.Type): ReadonlyArray<LinkItem> => [
  company(params),
  department(params),
  team(params),
  member(params),
  doc(params),
]

export const companyLinks = (params: typeof Company.Type): ReadonlyArray<LinkItem> => [
  { text: "Engineering", href: `${company(params).href}/d/eng` },
]

export const departmentLinks = (params: typeof Department.Type): ReadonlyArray<LinkItem> => [
  { text: "Core team", href: `${department(params).href}/t/core` },
]

export const teamLinks = (params: typeof Team.Type): ReadonlyArray<LinkItem> => [
  { text: "Ada", href: `${team(params).href}/m/ada` },
]

export const memberLinks = (params: typeof Member.Type): ReadonlyArray<LinkItem> => [
  { text: "Onboarding", href: `${member(params).href}/doc/onboarding` },
  { text: "Travel", href: `${member(params).href}/doc/travel` },
]
