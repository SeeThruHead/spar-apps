import { Context, Effect, Layer } from "effect"

export type Named = { readonly name: string }

export type Doc = { readonly title: string; readonly authorId: string }

const upper = (id: string): string => id.charAt(0).toUpperCase() + id.slice(1)

const after = <A>(value: A): Effect.Effect<A> => Effect.as(Effect.sleep("300 millis"), value)

const authorOf = (id: string): string => (id.charAt(0).toLowerCase() <= "m" ? "ada" : "grace")

export class Server extends Context.Service<
  Server,
  {
    readonly company: (id: string) => Effect.Effect<Named>
    readonly department: (id: string) => Effect.Effect<Named>
    readonly team: (id: string) => Effect.Effect<Named>
    readonly member: (id: string) => Effect.Effect<Named>
    readonly document: (id: string) => Effect.Effect<Doc>
    readonly author: (id: string) => Effect.Effect<Named>
  }
>()("handbook/Server") {
  static readonly layer = Layer.succeed(
    Server,
    Server.of({
      company: (id) => after({ name: upper(id) }),
      department: (id) => after({ name: upper(id) }),
      team: (id) => after({ name: upper(id) }),
      member: (id) => after({ name: upper(id) }),
      document: (id) => after({ title: upper(id), authorId: authorOf(id) }),
      author: (id) => after({ name: id === "ada" ? "Ada Lovelace" : "Grace Hopper" }),
    }),
  )
}
