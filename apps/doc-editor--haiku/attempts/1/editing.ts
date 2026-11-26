import { Effect } from "effect"
import { Handle } from "spar"
import { DocStore, HistoryStore } from "./Document.ts"
import type { Section } from "./Document.ts"

export const problemWith = (
  sections: ReadonlyArray<Section>,
  heading: string,
  ownId: number,
): string => {
  if (heading === "") return "Heading is required"
  const lower = heading.toLowerCase()
  const taken = sections.some(
    (section) => section.id !== ownId && section.heading.toLowerCase() === lower,
  )
  return taken ? "Another section already has that heading" : ""
}

export const focusLater = (handle: Handle.Handle) =>
  Effect.andThen(Effect.yieldNow, Handle.focus(handle))

export const withEditor = Effect.fnUntraced(function* () {
  const doc = yield* DocStore
  const history = yield* HistoryStore

  const add = (heading: string, body: string) =>
    Effect.gen(function* () {
      const sections = yield* doc.select.sections.get
      const name = heading.trim()
      const problem = problemWith(sections, name, -1)
      if (problem !== "") return problem
      yield* history.commands.recorded(sections)
      yield* doc.commands.added({ heading: name, body })
      return ""
    })

  const edit = (id: number, heading: string, body: string) =>
    Effect.gen(function* () {
      const sections = yield* doc.select.sections.get
      const name = heading.trim()
      const problem = problemWith(sections, name, id)
      if (problem !== "") return problem
      const current = sections.find((section) => section.id === id)
      if (current === undefined || (current.heading === name && current.body === body)) return ""
      yield* history.commands.recorded(sections)
      yield* doc.commands.edited({ id, heading: name, body })
      return ""
    })

  const move = (input: { readonly id: number; readonly delta: number }) =>
    Effect.gen(function* () {
      const sections = yield* doc.select.sections.get
      const index = sections.findIndex((section) => section.id === input.id)
      const target = index + input.delta
      if (index < 0 || target < 0 || target >= sections.length) return
      yield* history.commands.recorded(sections)
      yield* doc.commands.moved({ id: input.id, delta: input.delta })
    })

  const remove = (id: number) =>
    Effect.gen(function* () {
      const sections = yield* doc.select.sections.get
      if (!sections.some((section) => section.id === id)) return
      yield* history.commands.recorded(sections)
      yield* doc.commands.deleted(id)
    })

  const undo = Effect.gen(function* () {
    const past = (yield* history.state.get).past
    const previous = past[past.length - 1]
    if (previous === undefined) return
    const sections = yield* doc.select.sections.get
    yield* doc.commands.restored(previous)
    yield* history.commands.undone(sections)
  })

  const redo = Effect.gen(function* () {
    const future = (yield* history.state.get).future
    const next = future[0]
    if (next === undefined) return
    const sections = yield* doc.select.sections.get
    yield* doc.commands.restored(next)
    yield* history.commands.redone(sections)
  })

  return {
    add,
    edit,
    move,
    remove,
    undo,
    redo,
    canUndo: history.select.canUndo,
    canRedo: history.select.canRedo,
  }
})
