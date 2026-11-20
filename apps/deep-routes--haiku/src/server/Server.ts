import { Context, Effect, Layer } from "effect"
import type { Named, Titled } from "../data.ts"

const wait = Effect.sleep("300 millis")

const capitalized = (id: string): string => `${id.charAt(0).toUpperCase()}${id.slice(1)}`

const authorIdOf = (id: string): string => (/^[a-m]/i.test(id) ? "ada" : "grace")

const authorNameOf = (authorId: string): string =>
  authorId === "ada" ? "Ada Lovelace" : "Grace Hopper"

export class Server extends Context.Service<
  Server,
  {
    readonly company: (id: string) => Effect.Effect<Named>
    readonly department: (id: string) => Effect.Effect<Named>
    readonly team: (id: string) => Effect.Effect<Named>
    readonly member: (id: string) => Effect.Effect<Named>
    readonly document: (id: string) => Effect.Effect<Titled>
    readonly author: (authorId: string) => Effect.Effect<Named>
  }
>()("handbook/Server") {
  static readonly layer = Layer.succeed(
    Server,
    Server.of({
      company: (id) => Effect.as(wait, { name: capitalized(id) }),
      department: (id) => Effect.as(wait, { name: capitalized(id) }),
      team: (id) => Effect.as(wait, { name: capitalized(id) }),
      member: (id) => Effect.as(wait, { name: capitalized(id) }),
      document: (id) => Effect.as(wait, { title: capitalized(id), authorId: authorIdOf(id) }),
      author: (authorId) => Effect.as(wait, { name: authorNameOf(authorId) }),
    }),
  )
}
