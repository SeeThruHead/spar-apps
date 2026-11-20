import { Schema } from "effect"
import { Router } from "spar"

export const OrdersSearch = Schema.Struct({
  text: Schema.optionalKey(Schema.String),
  status: Schema.optionalKey(Schema.String),
  sort: Schema.optionalKey(Schema.String),
  page: Schema.optionalKey(Schema.String),
})

export const ordersRoute = Router.route("/", OrdersSearch)
