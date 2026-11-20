import { Effect, Schema } from "effect"
import { Query, Router } from "spar"
import { OrdersInput, OrdersResult, Server, ServerUnreachable } from "./server/Server.ts"
import type { SortKey, StatusFilter } from "./server/Server.ts"

export class OrdersQuery extends Query.Tag<OrdersQuery>()("orders/Orders", {
  input: OrdersInput,
  success: OrdersResult,
  failure: ServerUnreachable,
  load: (input) => Effect.flatMap(Effect.service(Server), (server) => server.orders(input)),
  staleAfter: "30 seconds",
}) {}

export const Params = Schema.Struct({
  text: Schema.optionalKey(Schema.String),
  status: Schema.optionalKey(Schema.String),
  sort: Schema.optionalKey(Schema.String),
  page: Schema.optionalKey(Schema.String),
})

export type Params = typeof Params.Type

export const ordersRoute = Router.route("/", Params)

export type View = {
  readonly text: string
  readonly status: StatusFilter
  readonly sort: SortKey
  readonly page: number
}

const statusOf = (value: string | undefined): StatusFilter =>
  value === "paid" || value === "pending" || value === "refunded" ? value : "all"

const sortOf = (value: string | undefined): SortKey => (value === "total" ? "total" : "id")

const pageOf = (value: string | undefined): number => {
  const parsed = Math.floor(Number(value))
  return Number.isFinite(parsed) && parsed >= 1 ? parsed : 1
}

export const decode = (params: Params): View => ({
  text: params.text ?? "",
  status: statusOf(params.status),
  sort: sortOf(params.sort),
  page: pageOf(params.page),
})

export const encode = (view: View): Params => ({
  ...(view.text === "" ? {} : { text: view.text }),
  ...(view.status === "all" ? {} : { status: view.status }),
  ...(view.sort === "id" ? {} : { sort: view.sort }),
  ...(view.page === 1 ? {} : { page: String(view.page) }),
})

export const toInput = (params: Params): typeof OrdersInput.Type => decode(params)

export const pagesOf = (total: number | undefined): number =>
  Math.max(1, Math.ceil((total ?? 0) / 20))
