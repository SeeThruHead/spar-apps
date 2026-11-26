import { Context, Effect, Layer } from "effect"
import { type Entry, type Problems, checkServer, hasProblem } from "../rules.ts"

export type Reply =
  | { readonly _tag: "Accepted" }
  | { readonly _tag: "Rejected"; readonly problems: Problems }

const replyFor = (entry: Entry): Reply => {
  const problems = checkServer(entry)

  return hasProblem(problems) ? { _tag: "Rejected", problems } : { _tag: "Accepted" }
}

export class ContactServer extends Context.Service<
  ContactServer,
  { readonly sendMessage: (entry: Entry) => Effect.Effect<Reply> }
>()("contact/ContactServer") {}

export const ContactServerLive = Layer.succeed(
  ContactServer,
  ContactServer.of({
    sendMessage: (entry: Entry) => Effect.sleep("400 millis").pipe(Effect.as(replyFor(entry))),
  }),
)
