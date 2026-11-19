import { Schema } from "effect"
import { Router } from "spar"

export const OrdersParams = Schema.Struct({
  text: Schema.optionalKey(Schema.String),
  status: Schema.optionalKey(Schema.String),
  sort: Schema.optionalKey(Schema.String),
  page: Schema.optionalKey(Schema.String),
})

export type OrdersParams = typeof OrdersParams.Type

export const ordersRoute = Router.route("/", OrdersParams)
