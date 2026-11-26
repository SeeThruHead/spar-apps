import { Context, Effect, Layer } from "effect"

const capitalized = (id: string): string => id.charAt(0).toUpperCase() + id.slice(1)

const answer = <A>(value: A): Effect.Effect<A> => Effect.as(Effect.sleep("300 millis"), value)

export class Server extends Context.Service<
  Server,
  {
    readonly company: (id: string) => Effect.Effect<{ readonly name: string }>
    readonly department: (id: string) => Effect.Effect<{ readonly name: string }>
    readonly team: (id: string) => Effect.Effect<{ readonly name: string }>
    readonly member: (id: string) => Effect.Effect<{ readonly name: string }>
    readonly document: (
      id: string,
    ) => Effect.Effect<{ readonly title: string; readonly authorId: string }>
    readonly author: (authorId: string) => Effect.Effect<{ readonly name: string }>
  }
>()("handbook/Server") {
  static readonly layer = Layer.succeed(
    Server,
    Server.of({
      company: (id) => answer({ name: capitalized(id) }),
      department: (id) => answer({ name: capitalized(id) }),
      team: (id) => answer({ name: capitalized(id) }),
      member: (id) => answer({ name: capitalized(id) }),
      document: (id) =>
        answer({
          title: capitalized(id),
          authorId: /^[a-m]/.test(id) ? "ada" : "grace",
        }),
      author: (authorId) =>
        answer({ name: authorId === "ada" ? "Ada Lovelace" : "Grace Hopper" }),
    }),
  )
}
