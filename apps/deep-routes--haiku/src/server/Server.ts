import { Context, Effect, Layer } from "effect"
import type { DocInfo, Named } from "../data.ts"

const upper = (id: string): string => id.charAt(0).toUpperCase() + id.slice(1)

const later = <A>(value: A): Effect.Effect<A> => Effect.as(Effect.sleep("300 millis"), value)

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
      company: (id) => later({ name: upper(id) }),
      department: (id) => later({ name: upper(id) }),
      team: (id) => later({ name: upper(id) }),
      member: (id) => later({ name: upper(id) }),
      document: (id) =>
        later({
          title: upper(id),
          authorId: /^[a-m]/i.test(id) ? "ada" : "grace",
        }),
      author: (authorId) =>
        later({ name: authorId === "ada" ? "Ada Lovelace" : "Grace Hopper" }),
    }),
  )
}
