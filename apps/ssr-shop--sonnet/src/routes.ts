import { Schema } from "effect"
import { Router } from "spar"

export const homeRoute = Router.route("/")

export const productRoute = Router.route("/p/:id", Schema.Struct({ id: Schema.String }))
