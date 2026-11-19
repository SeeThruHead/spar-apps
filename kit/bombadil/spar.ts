import { always, next, now } from "@antithesishq/bombadil"
import { actions, extract, weighted } from "@antithesishq/bombadil/browser"
import { clicks, inputs } from "@antithesishq/bombadil/browser/defaults/actions"

export {
  noConsoleErrors,
  noUncaughtExceptions,
  noUnhandledPromiseRejections,
} from "@antithesishq/bombadil/browser/defaults/properties"

type Glance = {
  readonly moments: number
  readonly lastSeq: number
  readonly refused: number
  readonly entries: number
  readonly momentsWithoutSpan: number
  readonly spansWithoutParent: number
}

const nothing: Glance = { moments: 0, lastSeq: 0, refused: 0, entries: 0, momentsWithoutSpan: 0, spansWithoutParent: 0 }

const spar = extract((state): Glance => Reflect.get(state.window, "__corpusNow") ?? nothing)

const focus = extract((state) => {
  const active = state.document.activeElement

  return {
    onBody: active === null || active === state.document.body,
    element: active === null ? "none" : `${active.tagName.toLowerCase()} ${active.getAttribute("aria-label") ?? active.textContent?.trim().slice(0, 40) ?? ""}`,
  }
})

const typed = extract((state) =>
  Object.fromEntries(
    Array.from(state.document.querySelectorAll<HTMLInputElement | HTMLTextAreaElement>("input:not([type=checkbox]):not([type=radio]), textarea")).map(
      (field, index) => [`${field.getAttribute("aria-label") ?? field.name ?? ""}#${index}`, field.value],
    ),
  ),
)

const screen = extract((state) => ({
  text: state.document.body?.innerText ?? "",
  alerts: Array.from(state.document.querySelectorAll('[role="alert"], [role="status"], [aria-live]'))
    .map((node) => node.textContent?.trim() ?? "")
    .filter((text) => text !== ""),
}))

const last = extract((state) => {
  const action = state.lastAction
  if (action === null) return "none"
  if (typeof action === "string") return action

  return Object.keys(action)[0] ?? "unknown"
})

export const focusIsNeverLost = always(
  now(() => !focus.current.onBody).implies(next(() => !focus.current.onBody)),
)

const keptAfterWaiting = (before: Readonly<Record<string, string>>): boolean => {
  if (last.current !== "Wait") return true

  return Object.entries(before).every(([field, value]) => (typed.current[field] ?? value) === value)
}

export const whatWasTypedIsNotLostByWaiting = always(() => {
  const before = typed.current

  return next(() => keptAfterWaiting(before))
})

const fieldsNow = (): string => Object.entries(typed.current).flat().join("\u0000")

const accountedFor = (before: { readonly text: string; readonly seq: number; readonly fields: string }): boolean => {
  if (screen.current.text === before.text) return true
  if (spar.current.lastSeq > before.seq) return true
  if (fieldsNow() !== before.fields) return true

  return last.current === "TypeText"
}

export const everyChangeOnScreenIsInTheLog = always(() => {
  const before = { text: screen.current.text, seq: spar.current.lastSeq, fields: fieldsNow() }

  return next(() => accountedFor(before))
})

export const aRefusedCommandIsVisible = always(() => {
  const before = spar.current.refused

  return next(() => spar.current.refused === before || screen.current.alerts.length > 0)
})

export const everyLoggedMomentHasItsSpan = always(() => spar.current.momentsWithoutSpan === 0)

export const everySpanJoinsItsTrace = always(() => spar.current.spansWithoutParent === 0)

const keys = weighted([
  [3, actions(() => [{ PressKey: { code: 9 } }])],
  [2, actions(() => [{ PressKey: { code: 13 } }])],
  [1, actions(() => [{ PressKey: { code: 27 } }])],
  [1, actions(() => [{ PressKey: { code: 32 } }])],
])

const waits = actions(() => (last.current === "Wait" ? [] : ["Wait"]))

export const exploration = weighted([
  [100, clicks],
  [80, inputs],
  [40, keys],
  [10, waits],
])
