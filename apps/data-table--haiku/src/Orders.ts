import { Schema } from "effect"

export const pageSize = 20

export const Order = Schema.Struct({
  id: Schema.Int,
  customer: Schema.String,
  status: Schema.String,
  total: Schema.Int,
})

export type Order = typeof Order.Type

export const OrdersInput = Schema.Struct({
  text: Schema.String,
  status: Schema.String,
  sort: Schema.String,
  page: Schema.Int,
})

export type OrdersInput = typeof OrdersInput.Type

export const OrdersResult = Schema.Struct({
  rows: Schema.Array(Order),
  total: Schema.Int,
})

export type OrdersResult = typeof OrdersResult.Type

export const statusChoices: ReadonlyArray<string> = ["all", "paid", "pending", "refunded"]

export const sortChoices: ReadonlyArray<string> = ["id", "total"]

export type SearchParams = {
  readonly text?: string | undefined
  readonly status?: string | undefined
  readonly sort?: string | undefined
  readonly page?: string | undefined
}

const choose = (
  choices: ReadonlyArray<string>,
  value: string | undefined,
  fallback: string,
): string => choices.find((choice) => choice === value) ?? fallback

const pageOf = (value: string | undefined): number => {
  const page = Number(value)
  return Number.isInteger(page) && page >= 1 ? page : 1
}

export const controlsOf = (search: SearchParams): OrdersInput => ({
  text: search.text ?? "",
  status: choose(statusChoices, search.status, "all"),
  sort: choose(sortChoices, search.sort, "id"),
  page: pageOf(search.page),
})

export const pageCount = (total: number): number => Math.max(1, Math.ceil(total / pageSize))
