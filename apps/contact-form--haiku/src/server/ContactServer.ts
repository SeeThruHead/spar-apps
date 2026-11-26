import { Context, Effect, Layer, Ref } from "effect"

export type Message = {
  readonly name: string
  readonly email: string
  readonly topic: string
  readonly message: string
}

export type Problem = {
  readonly field: "email" | "message"
  readonly text: string
}

export type SendResult =
  | { readonly _tag: "Accepted"; readonly reference: string }
  | { readonly _tag: "Rejected"; readonly problems: ReadonlyArray<Problem> }

const blockedDomains: ReadonlyArray<string> = ["blocked.test", "spam.test"]

const spamPhrases: ReadonlyArray<string> = ["free money", "click here"]

const emailDomainProblem: Problem = { field: "email", text: "This email domain is not accepted" }

const spamProblem: Problem = { field: "message", text: "This message looks like spam" }

const domainOf = (email: string): string => email.slice(email.indexOf("@") + 1).toLowerCase()

const isSpam = (text: string): boolean =>
  spamPhrases.some((phrase) => text.toLowerCase().includes(phrase))

const problemsOf = (message: Message): ReadonlyArray<Problem> => [
  ...(blockedDomains.includes(domainOf(message.email)) ? [emailDomainProblem] : []),
  ...(isSpam(message.message) ? [spamProblem] : []),
]

const accepted = (reference: string): SendResult => ({ _tag: "Accepted", reference })

const rejected = (problems: ReadonlyArray<Problem>): SendResult => ({
  _tag: "Rejected",
  problems,
})

export class ContactServer extends Context.Service<
  ContactServer,
  { readonly sendMessage: (message: Message) => Effect.Effect<SendResult> }
>()("contact/ContactServer") {
  static readonly layer = Layer.effect(
    ContactServer,
    Effect.gen(function* () {
      const lastReference = yield* Ref.make(1000)

      const sendMessage = (message: Message): Effect.Effect<SendResult> =>
        Effect.gen(function* () {
          yield* Effect.sleep("400 millis")
          const problems = problemsOf(message)
          if (problems.length > 0) return rejected(problems)
          const last = yield* Ref.updateAndGet(lastReference, (count) => count + 1)
          return accepted(`REF-${last}`)
        })

      return ContactServer.of({ sendMessage })
    }),
  )
}
