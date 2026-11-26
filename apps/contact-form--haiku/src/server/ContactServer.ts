import { Context, Effect, Layer, Schema } from "effect"
import { Problem, type Draft, serverProblems } from "../contact.ts"

export class SendRejected extends Schema.TaggedError<
  SendRejected,
  { readonly brand: unique symbol }
>()("SendRejected", { problems: Schema.Array(Problem) }) {}

// Kept at module level so every provided copy of the server numbers on from the same count.
let sent = 0

const sendMessage = Effect.fn("ContactServer.sendMessage")(function* (draft: Draft) {
  yield* Effect.sleep("400 millis")

  const problems = serverProblems(draft)

  if (problems.length > 0) return yield* new SendRejected({ problems })

  sent += 1

  return `REF-${1000 + sent}`
})

export class ContactServer extends Context.Service<
  ContactServer,
  {
    readonly sendMessage: (draft: Draft) => Effect.Effect<string, SendRejected>
  }
>()("contact/ContactServer") {
  static readonly layer = Layer.succeed(ContactServer, ContactServer.of({ sendMessage }))
}
