import { Schema } from "effect"
import { Router } from "spar"
import { pageSize } from "./api.ts"
import type { OrdersInput, Sort, Status } from "./api.ts"

export const Params = Schema.Struct({
  text: Schema.optional(Schema.String),
  status: Schema.optional(Schema.String),
  sort: Schema.optional(Schema.String),
  page: Schema.optional(Schema.String),
})

export type Params = typeof Params.Type

export const ordersRoute = Router.route("/", Params)

const statusOf = (value: string | undefined): Status =>
  value === "paid" || value === "pending" || value === "refunded" ? value : "all"

const sortOf = (value: string | undefined): Sort => (value === "total" ? "total" : "id")

const pageOf = (value: string | undefined): number => {
  const parsed = Number.parseInt(value ?? "1", 10)

  return Number.isInteger(parsed) && parsed >= 1 ? parsed : 1
}

export const inputOf = (params: Params): OrdersInput => ({
  text: params.text ?? "",
  status: statusOf(params.status),
  sort: sortOf(params.sort),
  page: pageOf(params.page),
})

export const paramsOf = (input: OrdersInput): Params => ({
  text: input.text,
  status: input.status,
  sort: input.sort,
  page: String(input.page),
})

export const pagesOf = (total: number): number => Math.max(1, Math.ceil(total / pageSize))
