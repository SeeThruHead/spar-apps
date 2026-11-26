import { Context, Effect, Layer } from "effect"
import type { Doc, Named } from "../model.ts"

const capitalized = (id: string): string => id.charAt(0).toUpperCase() + id.slice(1)

const authorIdFor = (id: string): string => {
  const first = id.charAt(0).toLowerCase()
  return first >= "a" && first <= "m" ? "ada" : "grace"
}

const nameOfAuthor = (authorId: string): string =>
  authorId === "ada" ? "Ada Lovelace" : "Grace Hopper"

export class Handbook extends Context.Service<
  Handbook,
  {
    readonly company: (id: string) => Effect.Effect<Named>
    readonly department: (id: string) => Effect.Effect<Named>
    readonly team: (id: string) => Effect.Effect<Named>
    readonly member: (id: string) => Effect.Effect<Named>
    readonly document: (id: string) => Effect.Effect<Doc>
    readonly author: (authorId: string) => Effect.Effect<Named>
  }
>()("handbook/Handbook") {
  static readonly layer = Layer.succeed(
    Handbook,
    Handbook.of({
      company: (id) => Effect.as(Effect.sleep("300 millis"), { name: capitalized(id) }),
      department: (id) => Effect.as(Effect.sleep("300 millis"), { name: capitalized(id) }),
      team: (id) => Effect.as(Effect.sleep("300 millis"), { name: capitalized(id) }),
      member: (id) => Effect.as(Effect.sleep("300 millis"), { name: capitalized(id) }),
      document: (id) =>
        Effect.as(Effect.sleep("300 millis"), {
          title: capitalized(id),
          authorId: authorIdFor(id),
        }),
      author: (authorId) =>
        Effect.as(Effect.sleep("300 millis"), { name: nameOfAuthor(authorId) }),
    }),
  )
}
