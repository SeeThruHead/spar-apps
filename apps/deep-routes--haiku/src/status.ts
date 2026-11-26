import { Option } from "effect"
import { AsyncResult } from "effect/reactivity"

export const pendingOf = <A, E>(result: AsyncResult.AsyncResult<A, E>): boolean =>
  result.waiting || !AsyncResult.isSuccess(result)

export const valueIn = <A, E>(result: AsyncResult.AsyncResult<A, E>): A | null =>
  Option.getOrNull(AsyncResult.value(result))

export const textIn = <A, E>(
  result: AsyncResult.AsyncResult<A, E>,
  label: (value: A) => string,
): string => {
  const value = valueIn(result)
  return value === null ? "" : label(value)
}
