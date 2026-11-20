import { Effect } from "effect"
import { DocStore } from "./DocStore.ts"
import { EditorStore } from "./EditorStore.ts"
import { type Section, edited, headingProblem, moved, removed, sameSections } from "./model.ts"

export const changes = Effect.gen(function* () {
  const doc = yield* DocStore
  const editor = yield* EditorStore

  const apply = (make: (before: ReadonlyArray<Section>) => ReadonlyArray<Section>) =>
    Effect.gen(function* () {
      const before = yield* doc.select.sections.get
      const next = make(before)

      if (!sameSections(before, next)) {
        yield* editor.commands.recorded({ sections: before })
        yield* doc.commands.replaced({ sections: next })
      }
    })

  const add = (heading: string, body: string) =>
    Effect.gen(function* () {
      const before = yield* doc.select.sections.get
      const trimmed = heading.trim()
      const problem = headingProblem(before, trimmed, null)

      if (problem === null) {
        yield* editor.commands.recorded({ sections: before })
        yield* doc.commands.added({ heading: trimmed, body })
      }

      return problem
    })

  const edit = (id: number, heading: string, body: string) =>
    Effect.gen(function* () {
      const before = yield* doc.select.sections.get
      const trimmed = heading.trim()
      const problem = headingProblem(before, trimmed, id)

      if (problem === null) {
        yield* apply((sections) => edited(sections, id, trimmed, body))
      }

      return problem
    })

  const move = (id: number, by: number) => apply((sections) => moved(sections, id, by))

  const remove = (id: number) => apply((sections) => removed(sections, id))

  const undo = Effect.gen(function* () {
    const past = yield* editor.select.past.get
    const current = yield* doc.select.sections.get
    const previous = past.at(-1)

    if (previous !== undefined) {
      yield* editor.commands.undone({ current })
      yield* doc.commands.replaced({ sections: previous })
    }
  })

  const redo = Effect.gen(function* () {
    const future = yield* editor.select.future.get
    const current = yield* doc.select.sections.get
    const next = future.at(-1)

    if (next !== undefined) {
      yield* editor.commands.redone({ current })
      yield* doc.commands.replaced({ sections: next })
    }
  })

  return { add, edit, move, remove, undo, redo }
})
