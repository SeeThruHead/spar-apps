import { Router } from "spar"
import { SearchParams } from "./model.ts"

export const salesRoute = Router.route("/", SearchParams)
