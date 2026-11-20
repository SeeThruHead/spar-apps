import { Context, Effect, Layer, Ref, Schema } from "effect"
import { Problem, problem } from "../contact.ts"
import type { Values } from "../contact.ts"

export class ContactRejected extends Schema.TaggedError<
  ContactRejected,
  { readonly brand: unique symbol }
>()("ContactRejected", { problems: Schema.Array(Problem) }) {}

const blockedDomains = ["blocked.test", "spam.test"]

const spamPhrases = ["free money", "click here"]

const serverProblems = (values: Values): ReadonlyArray<Problem> => {
  const domain = values.email.slice(values.email.indexOf("@") + 1).toLowerCase()
  const text = values.message.toLowerCase()

  return [
    ...(blockedDomains.includes(domain)
      ? [problem("email", "This email domain is not accepted")]
      : []),
    ...(spamPhrases.some((phrase) => text.includes(phrase))
      ? [problem("message", "This message looks like spam")]
      : []),
  ]
}

export class ContactServer extends Context.Service<
  ContactServer,
  {
    readonly sendMessage: (values: Values) => Effect.Effect<string, ContactRejected>
  }
>()("contact/ContactServer") {
  static readonly layer = Layer.effect(
    ContactServer,
    Effect.gen(function* () {
      const sent = yield* Ref.make(0)

      const sendMessage = Effect.fn("ContactServer.sendMessage")(function* (values: Values) {
        yield* Effect.sleep("400 millis")

        const problems = serverProblems(values)

        if (problems.length > 0) return yield* new ContactRejected({ problems })

        const count = yield* Ref.updateAndGet(sent, (n) => n + 1)

        return `REF-${1000 + count}`
      })

      return ContactServer.of({ sendMessage })
    }),
  )
}
