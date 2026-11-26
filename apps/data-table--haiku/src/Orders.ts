import { Effect, Schema } from "effect"
import { Query, Router } from "spar"
import { OrdersServer } from "./server/orders.ts"

export const Order = Schema.Struct({
  id: Schema.Int,
  customer: Schema.String,
  status: Schema.String,
  total: Schema.Int,
})

export type Order = typeof Order.Type

export const Loaded = Schema.Struct({
  rows: Schema.Array(Order),
  total: Schema.Int,
  page: Schema.Int,
})

export type Loaded = typeof Loaded.Type

export const Input = Schema.Struct({
  text: Schema.String,
  status: Schema.String,
  sort: Schema.String,
  page: Schema.Int,
})

export type Filters = typeof Input.Type

export class OrdersUnavailable extends Schema.TaggedError<
  OrdersUnavailable,
  { readonly brand: unique symbol }
>()("OrdersUnavailable", {}) {}

export class OrdersQuery extends Query.Tag<OrdersQuery>()("orders/Orders", {
  input: Input,
  success: Loaded,
  failure: OrdersUnavailable,
  load: (filters: Filters) =>
    Effect.map(
      Effect.flatMap(Effect.service(OrdersServer), (server) => server.orders(filters)),
      (answer) => ({ ...answer, page: filters.page }),
    ),
}) {}

export const OrdersSearch = Schema.Struct({
  text: Schema.optionalKey(Schema.String),
  status: Schema.optionalKey(Schema.String),
  sort: Schema.optionalKey(Schema.String),
  page: Schema.optionalKey(Schema.String),
})

export type Search = typeof OrdersSearch.Type

export const ordersRoute = Router.route("/", OrdersSearch)

export type Raw = {
  readonly text?: string | undefined
  readonly status?: string | undefined
  readonly sort?: string | undefined
  readonly page?: string | undefined
}

const statusOf = (value: string | undefined): string =>
  value === "paid" || value === "pending" || value === "refunded" ? value : "all"

const sortOf = (value: string | undefined): string => (value === "total" ? "total" : "id")

const pageOf = (value: string | undefined): number => {
  const page = Number(value)

  return Number.isInteger(page) && page >= 1 ? page : 1
}

export const filtersOf = (raw: Raw): Filters => ({
  text: raw.text ?? "",
  status: statusOf(raw.status),
  sort: sortOf(raw.sort),
  page: pageOf(raw.page),
})

export const addressOf = (filters: Filters): Search => ({
  text: filters.text,
  status: filters.status,
  sort: filters.sort,
  page: String(filters.page),
})

export const rawOf = (params: URLSearchParams): Raw => ({
  text: params.get("text") ?? undefined,
  status: params.get("status") ?? undefined,
  sort: params.get("sort") ?? undefined,
  page: params.get("page") ?? undefined,
})
