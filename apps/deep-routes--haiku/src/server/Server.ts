import { Context, Effect, Layer } from "effect"
import type { DocumentInfo, Named } from "../domain.ts"

const delayed = <A>(value: A): Effect.Effect<A> => Effect.as(Effect.sleep("300 millis"), value)

const capitalized = (id: string): string => id.slice(0, 1).toUpperCase() + id.slice(1)

const authorIdOf = (id: string): string => {
  const first = id.slice(0, 1).toLowerCase()
  return first >= "a" && first <= "m" ? "ada" : "grace"
}

const authorNameOf = (authorId: string): string =>
  authorId === "ada" ? "Ada Lovelace" : "Grace Hopper"

export class Server extends Context.Service<
  Server,
  {
    readonly company: (id: string) => Effect.Effect<Named>
    readonly department: (id: string) => Effect.Effect<Named>
    readonly team: (id: string) => Effect.Effect<Named>
    readonly member: (id: string) => Effect.Effect<Named>
    readonly document: (id: string) => Effect.Effect<DocumentInfo>
    readonly author: (authorId: string) => Effect.Effect<Named>
  }
>()("handbook/Server") {
  static readonly layer = Layer.succeed(
    Server,
    Server.of({
      company: (id) => delayed({ name: capitalized(id) }),
      department: (id) => delayed({ name: capitalized(id) }),
      team: (id) => delayed({ name: capitalized(id) }),
      member: (id) => delayed({ name: capitalized(id) }),
      document: (id) => delayed({ title: capitalized(id), authorId: authorIdOf(id) }),
      author: (authorId) => delayed({ name: authorNameOf(authorId) }),
    }),
  )
}
