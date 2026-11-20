import { Context, Effect, Layer, Ref } from "effect"
import { Rejected } from "../api.ts"
import type { Outgoing, Problem, Reference } from "../api.ts"

const blockedDomains = ["blocked.test", "spam.test"]

const spamPhrases = ["free money", "click here"]

const problemsOf = (sent: Outgoing): ReadonlyArray<Problem> => {
  const domain = sent.email.slice(sent.email.lastIndexOf("@") + 1).toLowerCase()
  const text = sent.message.toLowerCase()
  const emailProblems: ReadonlyArray<Problem> = blockedDomains.includes(domain)
    ? [{ field: "email", message: "This email domain is not accepted" }]
    : []
  const messageProblems: ReadonlyArray<Problem> = spamPhrases.some((phrase) =>
    text.includes(phrase),
  )
    ? [{ field: "message", message: "This message looks like spam" }]
    : []

  return [...emailProblems, ...messageProblems]
}

export class ContactServer extends Context.Service<
  ContactServer,
  {
    readonly send: (sent: Outgoing) => Effect.Effect<Reference, Rejected>
  }
>()("contact/ContactServer") {
  static readonly layer = Layer.effect(
    ContactServer,
    Effect.gen(function* () {
      const sentCount = yield* Ref.make(0)

      const send = Effect.fn("ContactServer.send")(function* (sent: Outgoing) {
        yield* Effect.sleep("400 millis")

        const problems = problemsOf(sent)

        if (problems.length > 0) return yield* new Rejected({ problems })

        const count = yield* Ref.updateAndGet(sentCount, (n) => n + 1)

        return { reference: `REF-${1000 + count}` }
      })

      return ContactServer.of({ send })
    }),
  )
}
