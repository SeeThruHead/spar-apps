import { Context, Effect, Layer, Ref, Schema } from "effect"

export class Rejected extends Schema.TaggedError<Rejected, { readonly brand: unique symbol }>()(
  "Rejected",
  {
    problems: Schema.Array(Schema.Struct({ field: Schema.String, text: Schema.String })),
  },
) {}

export type Problem = { readonly field: string; readonly text: string }

export type Outgoing = {
  readonly name: string
  readonly email: string
  readonly topic: string
  readonly message: string
}

const blockedDomains: ReadonlyArray<string> = ["blocked.test", "spam.test"]

const spamPhrases: ReadonlyArray<string> = ["free money", "click here"]

const domainOf = (email: string): string => email.slice(email.indexOf("@") + 1).toLowerCase()

const emailProblems = (email: string): ReadonlyArray<Problem> =>
  blockedDomains.includes(domainOf(email))
    ? [{ field: "email", text: "This email domain is not accepted" }]
    : []

const messageProblems = (message: string): ReadonlyArray<Problem> =>
  spamPhrases.some((phrase) => message.toLowerCase().includes(phrase))
    ? [{ field: "message", text: "This message looks like spam" }]
    : []

export class Server extends Context.Service<
  Server,
  {
    readonly sendMessage: (outgoing: Outgoing) => Effect.Effect<string, Rejected>
  }
>()("contact/Server") {
  static readonly layer = Layer.effect(
    Server,
    Effect.gen(function* () {
      const sent = yield* Ref.make(0)

      const sendMessage = Effect.fn("Server.sendMessage")(function* (outgoing: Outgoing) {
        yield* Effect.sleep("400 millis")

        const problems = [...emailProblems(outgoing.email), ...messageProblems(outgoing.message)]

        if (problems.length > 0) return yield* new Rejected({ problems })

        const count = yield* Ref.updateAndGet(sent, (now) => now + 1)

        return `REF-${1000 + count}`
      })

      return Server.of({ sendMessage })
    }),
  )
}
