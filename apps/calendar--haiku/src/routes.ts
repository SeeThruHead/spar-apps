import { Schema } from "effect"
import { Router } from "spar"

const Year = Schema.String.check(
  Schema.makeFilter((text) => /^\d{4}$/.test(text) || "A year is four digits"),
)

const Month = Schema.String.check(
  Schema.makeFilter((text) => /^(0[1-9]|1[0-2])$/.test(text) || "A month is 01 to 12"),
)

export const home = Router.route("/")

export const monthRoute = Router.route(
  "/:year/:month",
  Schema.Struct({ year: Year, month: Month }),
)

export const TODAY_PARAMS = { year: "2026", month: "11" }
