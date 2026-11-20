import { Duration, Effect } from "effect"
import { Handle } from "spar"
import { DocStore } from "./DocStore.ts"
import { HistoryStore } from "./HistoryStore.ts"
import type { Section } from "./Model.ts"
import { ViewStore } from "./ViewStore.ts"

const problemWith = (others: ReadonlyArray<Section>, heading: string): string | null => {
  if (heading === "") return "Heading is required"
  const wanted = heading.toLowerCase()
  return others.some((other) => other.heading.toLowerCase() === wanted)
    ? "Another section already has that heading"
    : null
}

export const focusSoon = (handle: Handle.Handle) =>
  Effect.ignore(Effect.andThen(Effect.sleep(Duration.millis(30)), Handle.focus(handle)))

export const makeOps = Effect.gen(function* () {
  const doc = yield* DocStore
  const history = yield* HistoryStore
  const view = yield* ViewStore

  const change = (next: ReadonlyArray<Section>) =>
    Effect.gen(function* () {
      const before = yield* doc.select.sections.get
      yield* history.commands.recorded(before)
      yield* doc.commands.replaced(next)
    })

  const add = (heading: string, body: string) =>
    Effect.gen(function* () {
      const all = yield* doc.select.sections.get
      const trimmed = heading.trim()
      const problem = problemWith(all, trimmed)
      if (problem !== null) return problem
      yield* history.commands.recorded(all)
      yield* doc.commands.added({ heading: trimmed, body })
      return null
    })

  const save = (id: string, heading: string, body: string) =>
    Effect.gen(function* () {
      const all = yield* doc.select.sections.get
      const trimmed = heading.trim()
      const problem = problemWith(
        all.filter((other) => other.id !== id),
        trimmed,
      )
      if (problem !== null) return problem
      const current = all.find((other) => other.id === id)
      const same = current !== undefined && current.heading === trimmed && current.body === body
      if (current === undefined || same) return null
      yield* change(
        all.map((other) => (other.id === id ? { id, heading: trimmed, body } : other)),
      )
      return null
    })

  const move = (id: string, by: number) =>
    Effect.gen(function* () {
      const all = yield* doc.select.sections.get
      const index = all.findIndex((other) => other.id === id)
      const target = index + by
      const here = all[index]
      const there = all[target]
      if (here === undefined || there === undefined) return
      yield* change(
        all.map((other, position) =>
          position === index ? there : position === target ? here : other,
        ),
      )
    })

  const remove = (id: string) =>
    Effect.gen(function* () {
      const all = yield* doc.select.sections.get
      yield* change(all.filter((other) => other.id !== id))
    })

  const undo = Effect.gen(function* () {
    const past = yield* history.select.past.get
    const last = past[past.length - 1]
    if (last === undefined) return
    const current = yield* doc.select.sections.get
    yield* history.commands.undone(current)
    yield* doc.commands.replaced(last)
    yield* view.commands.closed()
  })

  const redo = Effect.gen(function* () {
    const future = yield* history.select.future.get
    const next = future[future.length - 1]
    if (next === undefined) return
    const current = yield* doc.select.sections.get
    yield* history.commands.redone(current)
    yield* doc.commands.replaced(next)
    yield* view.commands.closed()
  })

  return {
    add,
    save,
    move,
    remove,
    undo,
    redo,
    open: (id: string) => view.commands.opened(id),
    close: () => view.commands.closed(),
  }
})
