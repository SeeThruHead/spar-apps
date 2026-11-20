import { Schema } from "effect"
import { Router } from "spar"

export const home = Router.route("/")

export const MonthParams = Schema.Struct({ year: Schema.String, month: Schema.String })

export const monthRoute = Router.route("/:year/:month", MonthParams)

export const todayParams = { year: "2026", month: "11" }
