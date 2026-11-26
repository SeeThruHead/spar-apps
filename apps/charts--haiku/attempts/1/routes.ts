import { Router } from "spar"
import { SalesParams } from "./api.ts"

export const salesRoute = Router.route("/", SalesParams)
