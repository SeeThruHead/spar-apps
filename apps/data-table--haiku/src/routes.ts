import { Schema } from "effect"
import { Router } from "spar"
import { normalizeSort, normalizeStatus } from "./orders.ts"
import type { OrdersInput } from "./orders.ts"

export const SearchParams = Schema.Struct({
  text: Schema.optionalKey(Schema.String),
  status: Schema.optionalKey(Schema.String),
  sort: Schema.optionalKey(Schema.String),
  page: Schema.optionalKey(Schema.String),
})

export type SearchParams = typeof SearchParams.Type

export const ordersRoute = Router.route("/", SearchParams)

export const pageOf = (raw: string | undefined): number => {
  const page = Number(raw)

  return Number.isInteger(page) && page >= 1 ? page : 1
}

export const filtersOf = (params: SearchParams): OrdersInput => ({
  text: params.text ?? "",
  status: normalizeStatus(params.status),
  sort: normalizeSort(params.sort),
  page: pageOf(params.page),
})

export const searchOf = (filters: OrdersInput): SearchParams => ({
  ...(filters.text === "" ? {} : { text: filters.text }),
  ...(filters.status === "all" ? {} : { status: filters.status }),
  ...(filters.sort === "id" ? {} : { sort: filters.sort }),
  ...(filters.page === 1 ? {} : { page: String(filters.page) }),
})
