import { Context, Effect, Layer, Schema } from "effect"

export class ServerUnreachable extends Schema.TaggedError<
  ServerUnreachable,
  { readonly brand: unique symbol }
>()("ServerUnreachable", {}) {}

export const Named = Schema.Struct({ name: Schema.String })

export type Named = typeof Named.Type

export const DocInfo = Schema.Struct({ title: Schema.String, authorId: Schema.String })

export type DocInfo = typeof DocInfo.Type

const capitalise = (id: string): string => id.charAt(0).toUpperCase() + id.slice(1)

const startsAtoM = (id: string): boolean =>
  id.charAt(0).toLowerCase() >= "a" && id.charAt(0).toLowerCase() <= "m"

export class Server extends Context.Service<
  Server,
  {
    readonly company: (id: string) => Effect.Effect<Named>
    readonly department: (id: string) => Effect.Effect<Named>
    readonly team: (id: string) => Effect.Effect<Named>
    readonly member: (id: string) => Effect.Effect<Named>
    readonly document: (id: string) => Effect.Effect<DocInfo>
    readonly author: (authorId: string) => Effect.Effect<Named>
  }
>()("handbook/Server") {
  static readonly layer = Layer.succeed(
    Server,
    Server.of({
      company: (id) => Effect.as(Effect.sleep("300 millis"), { name: capitalise(id) }),
      department: (id) => Effect.as(Effect.sleep("300 millis"), { name: capitalise(id) }),
      team: (id) => Effect.as(Effect.sleep("300 millis"), { name: capitalise(id) }),
      member: (id) => Effect.as(Effect.sleep("300 millis"), { name: capitalise(id) }),
      document: (id) =>
        Effect.as(Effect.sleep("300 millis"), {
          title: capitalise(id),
          authorId: startsAtoM(id) ? "ada" : "grace",
        }),
      author: (authorId) =>
        Effect.as(Effect.sleep("300 millis"), {
          name: authorId === "ada" ? "Ada Lovelace" : "Grace Hopper",
        }),
    }),
  )
}
