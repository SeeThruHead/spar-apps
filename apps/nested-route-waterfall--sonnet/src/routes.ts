import { Schema } from "effect"
import { Router } from "spar"

export const SpaceParams = Schema.Struct({ space: Schema.String })

export const PageParams = Schema.Struct({ space: Schema.String, page: Schema.String })

export const home = Router.route("/")

export const spaceRoute = Router.route("/space/:space", SpaceParams)

export const pageRoute = Router.route("/space/:space/page/:page", PageParams)
