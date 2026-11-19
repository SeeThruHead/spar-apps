import { Context, Effect, Layer } from "effect"
import type { Named, Titled } from "../api.ts"

export class Handbook extends Context.Service<
  Handbook,
  {
    readonly company: (id: string) => Effect.Effect<Named>
    readonly department: (id: string) => Effect.Effect<Named>
    readonly team: (id: string) => Effect.Effect<Named>
    readonly member: (id: string) => Effect.Effect<Named>
    readonly document: (id: string) => Effect.Effect<Titled>
    readonly author: (authorId: string) => Effect.Effect<Named>
  }
>()("handbook/Handbook") {}

const capital = (id: string): string => id.charAt(0).toUpperCase() + id.slice(1)

const authorOf = (id: string): string => (/^[a-m]/.test(id) ? "ada" : "grace")

const nameOf = (authorId: string): string => (authorId === "ada" ? "Ada Lovelace" : "Grace Hopper")

const answer = <A>(value: A): Effect.Effect<A> => Effect.as(Effect.sleep("300 millis"), value)

export const HandbookLive = Layer.effect(
  Handbook,
  Effect.succeed(
    Handbook.of({
      company: (id) => answer({ name: capital(id) }),
      department: (id) => answer({ name: capital(id) }),
      team: (id) => answer({ name: capital(id) }),
      member: (id) => answer({ name: capital(id) }),
      document: (id) => answer({ title: capital(id), authorId: authorOf(id) }),
      author: (authorId) => answer({ name: nameOf(authorId) }),
    }),
  ),
)
