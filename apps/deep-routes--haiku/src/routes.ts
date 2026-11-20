import { Schema } from "effect"
import { Router } from "spar"

const Company = Schema.Struct({ company: Schema.String })

const Department = Schema.Struct({ ...Company.fields, department: Schema.String })

const Team = Schema.Struct({ ...Department.fields, team: Schema.String })

const Member = Schema.Struct({ ...Team.fields, member: Schema.String })

export const Address = Schema.Struct({ ...Member.fields, doc: Schema.String })

export type Address = typeof Address.Type

export const home = Router.route("/")

export const companyRoute = Router.route("/c/:company", Company)

export const departmentRoute = Router.route("/c/:company/d/:department", Department)

export const teamRoute = Router.route("/c/:company/d/:department/t/:team", Team)

export const memberRoute = Router.route("/c/:company/d/:department/t/:team/m/:member", Member)

export const documentRoute = Router.route(
  "/c/:company/d/:department/t/:team/m/:member/doc/:doc",
  Address,
)
