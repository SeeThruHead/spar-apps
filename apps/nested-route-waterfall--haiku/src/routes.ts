import { Router } from "spar"
import { PageParams, SpaceParams } from "./model.ts"

export const home = Router.route("/")

export const spaceRoute = Router.route("/space/:space", SpaceParams)

export const pageRoute = Router.route("/space/:space/page/:page", PageParams)
