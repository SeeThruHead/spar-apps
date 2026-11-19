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

export const DocParams = Schema.Struct({
  ...MemberParams.fields,
  doc: Schema.String,
})

export const home = Router.route("/")

export const companyLayer = Router.route("/c/:company/*", CompanyParams)
export const companyPage = Router.route("/c/:company", CompanyParams)

export const departmentLayer = Router.under(companyLayer, "/d/:department/*", DepartmentParams)
export const departmentPage = Router.under(companyLayer, "/d/:department", DepartmentParams)

export const teamLayer = Router.under(departmentLayer, "/t/:team/*", TeamParams)
export const teamPage = Router.under(departmentLayer, "/t/:team", TeamParams)

export const memberLayer = Router.under(teamLayer, "/m/:member/*", MemberParams)
export const memberPage = Router.under(teamLayer, "/m/:member", MemberParams)

export const docPage = Router.under(memberLayer, "/doc/:doc", DocParams)
