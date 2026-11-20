import { Schema } from "effect"
import { Router } from "spar"
import { sorts, statuses } from "./api.ts"
import type { OrdersInput } from "./api.ts"

export const Params = Schema.Struct({
  text: Schema.optionalKey(Schema.String),
  status: Schema.optionalKey(Schema.String),
  sort: Schema.optionalKey(Schema.String),
  page: Schema.optionalKey(Schema.String),
})

export type Params = typeof Params.Type

export const ordersRoute = Router.route("/", Params)

const pick = (value: string | undefined, allowed: ReadonlyArray<string>, fallback: string) =>
  value !== undefined && allowed.includes(value) ? value : fallback

const pageOf = (value: string | undefined): number => {
  const parsed = Number.parseInt(value ?? "1", 10)

  return Number.isInteger(parsed) && parsed > 0 ? parsed : 1
}

export const inputOf = (params: Params): OrdersInput => ({
  text: params.text ?? "",
  status: pick(params.status, statuses, "all"),
  sort: pick(params.sort, sorts, "id"),
  page: pageOf(params.page),
})

export const paramsFor = (current: Params, patch: Partial<OrdersInput>): Params => {
  const next = { ...inputOf(current), ...patch }

  return {
    text: next.text,
    status: next.status,
    sort: next.sort,
    page: String(next.page),
  }
}
