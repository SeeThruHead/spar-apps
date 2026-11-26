import { Router } from "spar"
import { FilterParams } from "./model.ts"

export const salesRoute = Router.route("/", FilterParams)
