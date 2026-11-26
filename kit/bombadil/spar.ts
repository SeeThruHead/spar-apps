import { always, next } from "@antithesishq/bombadil"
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

const nameOf = (element: Element): string =>
  `${element.tagName.toLowerCase()}|${element.getAttribute("aria-label") ?? ""}|${element.textContent?.trim().slice(0, 60) ?? ""}`

const focus = extract((state) => {
  const active = state.document.activeElement
  const onBody = active === null || active === state.document.body

  return {
    onBody,
    element: onBody ? "body" : nameOf(active),
    present: Array.from(state.document.querySelectorAll("button, a, input, select, textarea, [tabindex]")).map(nameOf),
  }
})

const stillThere = (element: string): boolean => focus.current.present.includes(element)

const keptOrLeftAlone = (element: string): boolean => {
  if (!focus.current.onBody) return true

  return stillThere(element)
}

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

export const focusIsNeverLostToARemovedElement = always(() => {
  if (focus.current.onBody) return true

  const element = focus.current.element

  return next(() => keptOrLeftAlone(element))
})

const keptAfterWaiting = (before: Readonly<Record<string, string>>): boolean => {
  if (last.current !== "Wait") return true

  return Object.entries(before).every(([field, value]) => (typed.current[field] ?? value) === value)
}

export const whatWasTypedIsNotLostByWaiting = always(() => {
  const before = typed.current

  return next(() => keptAfterWaiting(before))
})

const fieldsNow = (): string => Object.entries(typed.current).flat().join("\u0000")

type Seen = { readonly text: string; readonly seq: number; readonly fields: string }

const seenNow = (): Seen => ({ text: screen.current.text, seq: spar.current.lastSeq, fields: fieldsNow() })

const accountedFor = (earlier: Seen, before: Seen): boolean => {
  if (screen.current.text === before.text) return true
  if (spar.current.lastSeq > before.seq) return true
  if (before.seq > earlier.seq) return true
  if (fieldsNow() !== before.fields) return true

  return last.current === "TypeText"
}

const caughtUpWith = (before: Seen): boolean => spar.current.lastSeq > before.seq

export const everyChangeOnScreenIsInTheLog = always(() => {
  const earlier = seenNow()

  return next(() => {
    const before = seenNow()

    return next(() => {
      if (accountedFor(earlier, before)) return true

      return next(() => caughtUpWith(before))
    })
  })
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
