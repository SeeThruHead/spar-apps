import { Schema } from "effect"
import { Router } from "spar"
import { type OrdersInput, type Sort, type Status } from "./domain.ts"

export const OrdersParams = Schema.Struct({
  text: Schema.optionalKey(Schema.String),
  status: Schema.optionalKey(Schema.String),
  sort: Schema.optionalKey(Schema.String),
  page: Schema.optionalKey(Schema.String),
})

export type OrdersParams = typeof OrdersParams.Type

export const ordersRoute = Router.route("/", OrdersParams)

export const statusOf = (raw: string | undefined): Status =>
  raw === "paid"
    ? "paid"
    : raw === "pending"
      ? "pending"
      : raw === "refunded"
        ? "refunded"
        : "all"

export const sortOf = (raw: string | undefined): Sort => (raw === "total" ? "total" : "id")

export const pageOf = (raw: string | undefined): number => {
  const page = Number(raw)

  return Number.isInteger(page) && page >= 1 ? page : 1
}

export const toQuery = (params: OrdersParams): OrdersInput => ({
  text: params.text ?? "",
  status: statusOf(params.status),
  sort: sortOf(params.sort),
  page: pageOf(params.page),
})

export const toParams = (query: OrdersInput): OrdersParams => ({
  text: query.text,
  status: query.status,
  sort: query.sort,
  page: String(query.page),
})
