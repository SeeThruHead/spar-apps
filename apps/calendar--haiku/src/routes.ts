import { Schema } from "effect"
import { Router } from "spar"

export const home = Router.route("/")

const Year = Schema.String.check(
  Schema.makeFilter((text) => /^\d{4}$/.test(text) || "The year has four digits"),
)

const Month = Schema.String.check(
  Schema.makeFilter((text) => /^(0[1-9]|1[0-2])$/.test(text) || "The month is 01 to 12"),
)

export const monthRoute = Router.route(
  "/:year/:month",
  Schema.Struct({ year: Year, month: Month }),
)
