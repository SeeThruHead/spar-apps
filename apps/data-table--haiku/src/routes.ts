import { Schema } from "effect"
import { Router } from "spar"
import { OrdersInput } from "./orders.ts"

export const statuses = ["all", "paid", "pending", "refunded"] as const

export const sorts = ["id", "total"] as const

export const Search = Schema.Struct({
  text: Schema.optionalKey(Schema.String),
  status: Schema.optionalKey(Schema.String),
  sort: Schema.optionalKey(Schema.String),
  page: Schema.optionalKey(Schema.String),
})

export type Search = typeof Search.Type

export const ordersRoute = Router.route("/", Search)

export type Orders = {
  readonly text: string
  readonly status: string
  readonly sort: string
  readonly page: number
}

const oneOf = <A extends string>(
  options: ReadonlyArray<A>,
  value: string | undefined,
  fallback: A,
): A => options.find((option) => option === value) ?? fallback

const pageOf = (value: string | undefined): number => {
  const page = Number(value)
  return Number.isInteger(page) && page >= 1 ? page : 1
}

export const ordersOf = (search: Search): Orders => ({
  text: search.text ?? "",
  status: oneOf(statuses, search.status, "all"),
  sort: oneOf(sorts, search.sort, "id"),
  page: pageOf(search.page),
})

export const searchOf = (now: Orders): Search => ({
  ...(now.text === "" ? {} : { text: now.text }),
  ...(now.status === "all" ? {} : { status: now.status }),
  ...(now.sort === "id" ? {} : { sort: now.sort }),
  ...(now.page === 1 ? {} : { page: String(now.page) }),
})

export const inputOf = (now: Orders): OrdersInput => ({
  text: now.text,
  status: now.status,
  sort: now.sort,
  page: now.page,
})
