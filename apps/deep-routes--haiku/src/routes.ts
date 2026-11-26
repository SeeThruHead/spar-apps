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

export const homeRoute = Router.route("/")

export const companyRoute = Router.route("/c/:company", CompanyParams)

export const companyLayout = Router.route("/c/:company/*", CompanyParams)

export const departmentRoute = Router.under(companyLayout, "/d/:department", DepartmentParams)

export const departmentLayout = Router.under(companyLayout, "/d/:department/*", DepartmentParams)

export const teamRoute = Router.under(departmentLayout, "/t/:team", TeamParams)

export const teamLayout = Router.under(departmentLayout, "/t/:team/*", TeamParams)

export const memberRoute = Router.under(teamLayout, "/m/:member", MemberParams)

export const memberLayout = Router.under(teamLayout, "/m/:member/*", MemberParams)

export const documentRoute = Router.under(memberLayout, "/doc/:doc", DocumentParams)
