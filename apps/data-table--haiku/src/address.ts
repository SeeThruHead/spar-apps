import { PAGE_SIZE } from "./orders.ts"
import type { OrdersInput, Sort, Status } from "./orders.ts"
import type { OrdersParams } from "./routes.ts"

export type Shown = {
  readonly text: string
  readonly status: Status
  readonly sort: Sort
  readonly page: number
}

export const statusOf = (value: string | undefined): Status => {
  if (value === "paid" || value === "pending" || value === "refunded") return value
  return "all"
}

export const sortOf = (value: string | undefined): Sort => (value === "total" ? "total" : "id")

const pageOf = (value: string | undefined): number => {
  const page = Number(value)
  return Number.isInteger(page) && page >= 1 ? page : 1
}

export const shownOf = (params: OrdersParams): Shown => ({
  text: params.text ?? "",
  status: statusOf(params.status),
  sort: sortOf(params.sort),
  page: pageOf(params.page),
})

export const addressOf = (shown: Shown): OrdersParams => ({
  ...(shown.text === "" ? {} : { text: shown.text }),
  ...(shown.status === "all" ? {} : { status: shown.status }),
  ...(shown.sort === "id" ? {} : { sort: shown.sort }),
  ...(shown.page === 1 ? {} : { page: String(shown.page) }),
})

export const inputOf = (shown: Shown): OrdersInput => ({
  text: shown.text,
  status: shown.status,
  sort: shown.sort,
  page: shown.page,
})

export const lastPage = (total: number): number => Math.max(1, Math.ceil(total / PAGE_SIZE))
