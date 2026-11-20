import { Schema } from "effect"
import { Router } from "spar"
import { SortKey, StatusFilter, type OrdersInput } from "./api.ts"

export const OrdersParams = Schema.Struct({
  text: Schema.optional(Schema.String),
  status: Schema.optional(Schema.String),
  sort: Schema.optional(Schema.String),
  page: Schema.optional(Schema.String),
})

export type Params = typeof OrdersParams.Type

export const ordersRoute = Router.route("/", OrdersParams)

const statusOf = (raw: string | undefined): StatusFilter =>
  raw !== undefined && Schema.is(StatusFilter)(raw) ? raw : "all"

const sortOf = (raw: string | undefined): SortKey =>
  raw !== undefined && Schema.is(SortKey)(raw) ? raw : "id"

const pageOf = (raw: string | undefined): number => {
  const page = Number(raw)
  return Number.isInteger(page) && page >= 1 ? page : 1
}

export const inputOf = (now: Params): OrdersInput => ({
  text: now.text ?? "",
  status: statusOf(now.status),
  sort: sortOf(now.sort),
  page: pageOf(now.page),
})
