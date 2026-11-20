import { Schema } from "effect"
import { Router } from "spar"

const yearSchema = Schema.String.check(
  Schema.makeFilter((year) => /^\d{4}$/.test(year) || "Year must be four digits"),
)

const monthSchema = Schema.String.check(
  Schema.makeFilter((month) => /^(0[1-9]|1[0-2])$/.test(month) || "Month must be 01 to 12"),
)

export const home = Router.route("/")

export const monthRoute = Router.route(
  "/:year/:month",
  Schema.Struct({ year: yearSchema, month: monthSchema }),
)

export const todayParams = { year: "2026", month: "11" }
