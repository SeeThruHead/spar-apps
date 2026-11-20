import { Context, Duration, Effect, Layer, Ref } from "effect"

export type Message = {
  readonly name: string
  readonly email: string
  readonly topic: string
  readonly message: string
}

export type Answer =
  | { readonly accepted: true; readonly reference: string }
  | { readonly accepted: false; readonly problems: Readonly<Record<string, string>> }

const blockedDomains: ReadonlyArray<string> = ["blocked.test", "spam.test"]

const spamPhrases: ReadonlyArray<string> = ["free money", "click here"]

const domainOf = (email: string): string => email.slice(email.lastIndexOf("@") + 1).toLowerCase()

const emailProblems = (email: string): Readonly<Record<string, string>> =>
  blockedDomains.includes(domainOf(email)) ? { email: "This email domain is not accepted" } : {}

const messageProblems = (text: string): Readonly<Record<string, string>> =>
  spamPhrases.some((phrase) => text.toLowerCase().includes(phrase))
    ? { message: "This message looks like spam" }
    : {}

const problemsOf = (message: Message): Readonly<Record<string, string>> => ({
  ...emailProblems(message.email),
  ...messageProblems(message.message),
})

const rejected = (problems: Readonly<Record<string, string>>): Answer => ({
  accepted: false,
  problems,
})

const accepted = (reference: string): Answer => ({ accepted: true, reference })

export class ContactServer extends Context.Service<
  ContactServer,
  {
    readonly sendMessage: (message: Message) => Effect.Effect<Answer>
  }
>()("contact/ContactServer") {
  static readonly layer = Layer.effect(
    ContactServer,
    Effect.gen(function* () {
      const next = yield* Ref.make(1001)

      const sendMessage = (message: Message): Effect.Effect<Answer> =>
        Effect.gen(function* () {
          yield* Effect.sleep(Duration.millis(400))
          const problems = problemsOf(message)

          if (Object.keys(problems).length > 0) {
            return rejected(problems)
          }

          const number = yield* Ref.getAndUpdate(next, (current) => current + 1)

          return accepted(`REF-${number}`)
        })

      return { sendMessage }
    }),
  )
}
