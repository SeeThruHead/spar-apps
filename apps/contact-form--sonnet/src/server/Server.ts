import { Context, Effect, Layer, Ref } from "effect"
import { MessageRejected } from "../api.ts"
import type { Outgoing, Receipt } from "../api.ts"

const blockedDomains: ReadonlyArray<string> = ["blocked.test", "spam.test"]

const spamPhrases: ReadonlyArray<string> = ["free money", "click here"]

const domainOf = (email: string): string => email.slice(email.indexOf("@") + 1).toLowerCase()

const problemsOf = (input: Outgoing): Record<string, string> => ({
  ...(blockedDomains.includes(domainOf(input.email))
    ? { email: "This email domain is not accepted" }
    : {}),
  ...(spamPhrases.some((phrase) => input.message.toLowerCase().includes(phrase))
    ? { message: "This message looks like spam" }
    : {}),
})

export class Server extends Context.Service<
  Server,
  {
    readonly sendMessage: (input: Outgoing) => Effect.Effect<Receipt, MessageRejected>
  }
>()("contact/Server") {
  static readonly layer = Layer.effect(
    Server,
    Effect.gen(function* () {
      const sent = yield* Ref.make(0)

      const sendMessage = Effect.fn("Server.sendMessage")(function* (input: Outgoing) {
        yield* Effect.sleep("400 millis")

        const problems = problemsOf(input)

        if (Object.keys(problems).length > 0) return yield* new MessageRejected({ fields: problems })

        const count = yield* Ref.updateAndGet(sent, (now) => now + 1)

        return { reference: `REF-${1000 + count}` }
      })

      return Server.of({ sendMessage })
    }),
  )
}
