import { Effect } from "effect"
import type { Reactive } from "spar"

export type Draft = {
  readonly name: string
  readonly email: string
  readonly role: string
}

export type Entry = Draft & { readonly id: number }

const sameEmail = (left: string, right: string): boolean =>
  left.trim().toLowerCase() === right.trim().toLowerCase()

const duplicated = (people: ReadonlyArray<Entry>, email: string, exceptId: number | null): boolean =>
  people.some((person) => person.id !== exceptId && sameEmail(person.email, email))

const missingName = (draft: Draft): ReadonlyArray<string> =>
  draft.name.trim() === "" ? ["Name is required"] : []

const missingAt = (draft: Draft): ReadonlyArray<string> =>
  draft.email.includes("@") ? [] : ["Email must contain @"]

export const problemsOf = (
  people: ReadonlyArray<Entry>,
  draft: Draft,
  exceptId: number | null,
): ReadonlyArray<string> => {
  const basic = [...missingName(draft), ...missingAt(draft)]

  return basic.length === 0 && duplicated(people, draft.email, exceptId)
    ? ["That email is already on the list"]
    : basic
}

export const draftOf = (
  name: Reactive.Reactive<string>,
  email: Reactive.Reactive<string>,
  role: Reactive.Reactive<string>,
): Effect.Effect<Draft> =>
  Effect.gen(function* () {
    const typedName = yield* name.get
    const typedEmail = yield* email.get
    const chosenRole = yield* role.get

    return { name: typedName.trim(), email: typedEmail.trim(), role: chosenRole }
  })

export const blank: Entry = { id: -1, name: "", email: "", role: "Engineer" }
