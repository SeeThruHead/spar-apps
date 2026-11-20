import { Context, Effect, Layer, Ref } from "effect"

export type Message = {
  readonly name: string
  readonly email: string
  readonly topic: string
  readonly message: string
}

export type Answer = {
  readonly reference: string
  readonly emailProblem: string
  readonly messageProblem: string
}

const blockedDomains = ["blocked.test", "spam.test"]
const spamPhrases = ["free money", "click here"]

const domainOf = (email: string): string => email.slice(email.indexOf("@") + 1).toLowerCase()

const emailProblemOf = (email: string): string =>
  blockedDomains.includes(domainOf(email)) ? "This email domain is not accepted" : ""

const messageProblemOf = (message: string): string => {
  const lower = message.toLowerCase()
  return spamPhrases.some((phrase) => lower.includes(phrase)) ? "This message looks like spam" : ""
}

export class Server extends Context.Service<
  Server,
  {
    readonly sendMessage: (message: Message) => Effect.Effect<Answer>
  }
>()("contact/Server") {
  static readonly layer = Layer.effect(
    Server,
    Effect.gen(function* () {
      const sent = yield* Ref.make(0)

      const sendMessage = Effect.fn("Server.sendMessage")(function* (message: Message) {
        yield* Effect.sleep("400 millis")

        const emailProblem = emailProblemOf(message.email)
        const messageProblem = messageProblemOf(message.message)

        if (emailProblem !== "" || messageProblem !== "") {
          return { reference: "", emailProblem, messageProblem }
        }

        const count = yield* Ref.updateAndGet(sent, (total) => total + 1)

        return { reference: `REF-${1000 + count}`, emailProblem, messageProblem }
      })

      return Server.of({ sendMessage })
    }),
  )
}
