import { Context, Effect, Layer } from "effect"
import { ServerUnreachable } from "../api.ts"
import type { Doc, Named } from "../api.ts"

export { ServerUnreachable }

const capitalised = (id: string): string => id.charAt(0).toUpperCase() + id.slice(1)

const authorOf = (id: string): string => (/^[a-m]/i.test(id) ? "ada" : "grace")

const nameOfAuthor = (authorId: string): string =>
  authorId === "ada" ? "Ada Lovelace" : "Grace Hopper"

const answer = <A>(value: A): Effect.Effect<A, ServerUnreachable> =>
  Effect.as(Effect.sleep("300 millis"), value)

const named = (id: string): Effect.Effect<Named, ServerUnreachable> =>
  answer({ name: capitalised(id) })

export class Server extends Context.Service<
  Server,
  {
    readonly company: (id: string) => Effect.Effect<Named, ServerUnreachable>
    readonly department: (id: string) => Effect.Effect<Named, ServerUnreachable>
    readonly team: (id: string) => Effect.Effect<Named, ServerUnreachable>
    readonly member: (id: string) => Effect.Effect<Named, ServerUnreachable>
    readonly document: (id: string) => Effect.Effect<Doc, ServerUnreachable>
    readonly author: (authorId: string) => Effect.Effect<Named, ServerUnreachable>
  }
>()("handbook/Server") {
  static readonly layer = Layer.succeed(
    Server,
    Server.of({
      company: named,
      department: named,
      team: named,
      member: named,
      document: (id) => answer({ title: capitalised(id), authorId: authorOf(id) }),
      author: (authorId) => answer({ name: nameOfAuthor(authorId) }),
    }),
  )
}
