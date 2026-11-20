import { Effect, Schema } from "effect"
import { Query } from "spar"
import { Message, MailUnavailable } from "./domain.ts"
import { MailServer } from "./server/MailServer.ts"

export class MessagesQuery extends Query.Tag<MessagesQuery>()("inbox/Messages", {
  input: Schema.Void,
  success: Schema.Array(Message),
  failure: MailUnavailable,
  load: () => Effect.flatMap(Effect.service(MailServer), (server) => server.listMessages),
  staleAfter: "1 hour",
}) {}

export class MessageQuery extends Query.Tag<MessageQuery>()("inbox/Message", {
  input: Schema.String,
  success: Schema.NullOr(Message),
  failure: MailUnavailable,
  load: (id: string) => Effect.flatMap(Effect.service(MailServer), (server) => server.getMessage(id)),
}) {}
