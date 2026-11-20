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

export const companyPage = Router.route("/c/:company", Company)

export const departmentPage = Router.route("/c/:company/d/:department", Department)

export const teamPage = Router.route("/c/:company/d/:department/t/:team", Team)

export const memberPage = Router.route("/c/:company/d/:department/t/:team/m/:member", Member)

export const docPage = Router.route("/c/:company/d/:department/t/:team/m/:member/doc/:doc", Doc)
