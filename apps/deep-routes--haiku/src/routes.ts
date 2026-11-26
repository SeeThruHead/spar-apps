import { Schema } from "effect"
import { Router } from "spar"

export const Company = Schema.Struct({ company: Schema.String })

export const Department = Schema.Struct({ ...Company.fields, department: Schema.String })

export const Team = Schema.Struct({ ...Department.fields, team: Schema.String })

export const Member = Schema.Struct({ ...Team.fields, member: Schema.String })

export const Doc = Schema.Struct({ ...Member.fields, doc: Schema.String })

export const home = Router.route("/")

export const companyLeaf = Router.route("/c/:company", Company)

export const companyLayout = Router.route("/c/:company/*", Company)

export const departmentLeaf = Router.under(companyLayout, "/d/:department", Department)

export const departmentLayout = Router.under(companyLayout, "/d/:department/*", Department)

export const teamLeaf = Router.under(departmentLayout, "/t/:team", Team)

export const teamLayout = Router.under(departmentLayout, "/t/:team/*", Team)

export const memberLeaf = Router.under(teamLayout, "/m/:member", Member)

export const memberLayout = Router.under(teamLayout, "/m/:member/*", Member)

export const docLeaf = Router.under(memberLayout, "/doc/:doc", Doc)
