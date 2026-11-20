import { Schema } from "effect"
import { Router } from "spar"

export const CompanyParams = Schema.Struct({ company: Schema.String })

export const DepartmentParams = Schema.Struct({
  ...CompanyParams.fields,
  department: Schema.String,
})

export const TeamParams = Schema.Struct({
  ...DepartmentParams.fields,
  team: Schema.String,
})

export const MemberParams = Schema.Struct({
  ...TeamParams.fields,
  member: Schema.String,
})

export const DocumentParams = Schema.Struct({
  ...MemberParams.fields,
  doc: Schema.String,
})

export const home = Router.route("/")

export const companyPath = Router.route("/c/:company", CompanyParams)

export const departmentPath = Router.route("/c/:company/d/:department", DepartmentParams)

export const teamPath = Router.route("/c/:company/d/:department/t/:team", TeamParams)

export const memberPath = Router.route("/c/:company/d/:department/t/:team/m/:member", MemberParams)

export const documentPath = Router.route(
  "/c/:company/d/:department/t/:team/m/:member/doc/:doc",
  DocumentParams,
)

export const companyRoute = Router.route("/c/:company/*", CompanyParams)

export const departmentRoute = Router.under(companyRoute, "/d/:department/*", DepartmentParams)

export const teamRoute = Router.under(departmentRoute, "/t/:team/*", TeamParams)

export const memberRoute = Router.under(teamRoute, "/m/:member/*", MemberParams)

export const documentRoute = Router.under(memberRoute, "/doc/:doc", DocumentParams)
