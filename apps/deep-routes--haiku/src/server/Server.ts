import { Context, Effect, Layer, Schema } from "effect"

export class HandbookUnreachable extends Schema.TaggedError<
  HandbookUnreachable,
  { readonly brand: unique symbol }
>()("HandbookUnreachable", {}) {}

export const Named = Schema.Struct({ name: Schema.String })

export type Named = typeof Named.Type

export const Doc = Schema.Struct({ title: Schema.String, authorId: Schema.String })

export type Doc = typeof Doc.Type

const capitalize = (id: string): string => `${id.charAt(0).toUpperCase()}${id.slice(1)}`

const answer = <A>(value: A): Effect.Effect<A> => Effect.as(Effect.sleep("300 millis"), value)

export class Server extends Context.Service<
  Server,
  {
    readonly company: (id: string) => Effect.Effect<Named>
    readonly department: (id: string) => Effect.Effect<Named>
    readonly team: (id: string) => Effect.Effect<Named>
    readonly member: (id: string) => Effect.Effect<Named>
    readonly document: (id: string) => Effect.Effect<Doc>
    readonly author: (authorId: string) => Effect.Effect<Named>
  }
>()("handbook/Server") {
  static readonly layer = Layer.succeed(
    Server,
    Server.of({
      company: (id) => answer({ name: capitalize(id) }),
      department: (id) => answer({ name: capitalize(id) }),
      team: (id) => answer({ name: capitalize(id) }),
      member: (id) => answer({ name: capitalize(id) }),
      document: (id) =>
        answer({
          title: capitalize(id),
          authorId: /^[a-m]/.test(id) ? "ada" : "grace",
        }),
      author: (authorId) =>
        answer({ name: authorId === "ada" ? "Ada Lovelace" : "Grace Hopper" }),
    }),
  )
}
