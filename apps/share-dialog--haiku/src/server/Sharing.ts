import { Context, Effect, Layer, Ref } from "effect"
import { startingPeople } from "../model.ts"
import type { Invitable, Person } from "../model.ts"

const refusalFor = (known: ReadonlyArray<Person>, email: string): string | null =>
  known.some((person) => person.email.toLowerCase() === email.toLowerCase())
    ? `${email} already has access`
    : email.toLowerCase().endsWith("@blocked.test")
      ? "Invitations to blocked.test are not allowed"
      : null

export class Sharing extends Context.Service<
  Sharing,
  {
    readonly invite: (
      email: string,
      role: Invitable,
    ) => Effect.Effect<{ readonly refusal: string | null }>
    readonly remove: (email: string) => Effect.Effect<void>
  }
>()("share-dialog/Sharing") {
  static readonly layer = Layer.effect(
    Sharing,
    Effect.gen(function* () {
      const people = yield* Ref.make<ReadonlyArray<Person>>(startingPeople)

      const invite = Effect.fn("Sharing.invite")(function* (email: string, role: Invitable) {
        yield* Effect.sleep("600 millis")
        const refusal = refusalFor(yield* Ref.get(people), email)

        if (refusal === null) {
          yield* Ref.update(people, (list) => [...list, { email, role }])
        }

        return { refusal }
      })

      const remove = Effect.fn("Sharing.remove")(function* (email: string) {
        yield* Effect.sleep("400 millis")
        yield* Ref.update(people, (list) => list.filter((person) => person.email !== email))
      })

      return Sharing.of({ invite, remove })
    }),
  )
}
