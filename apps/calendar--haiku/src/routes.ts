import { Schema } from "effect"
import { Router } from "spar"

const yearText = Schema.String.check(
  Schema.makeFilter((text) => /^\d{4}$/.test(text) || "Year must be four digits"),
)

const monthText = Schema.String.check(
  Schema.makeFilter((text) => /^(0[1-9]|1[0-2])$/.test(text) || "Month must be 01 to 12"),
)

export const MonthParams = Schema.Struct({ year: yearText, month: monthText })

export const home = Router.route("/")

export const monthRoute = Router.route("/:year/:month", MonthParams)
