import { Effect, Schema } from "effect"
import { Query } from "spar"
import { Message } from "./domain.ts"
import { MailServer } from "./server/MailServer.ts"

export class MessagesQuery extends Query.Tag<MessagesQuery>()("mail/Messages", {
  input: Schema.Void,
  success: Schema.Array(Message),
  failure: Schema.String,
  load: () => Effect.flatMap(Effect.service(MailServer), (server) => server.listMessages),
  staleAfter: "1 hour",
}) {}

export class MessageQuery extends Query.Tag<MessageQuery>()("mail/Message", {
  input: Schema.Number,
  success: Schema.NullOr(Message),
  failure: Schema.String,
  load: (id: number) => Effect.flatMap(Effect.service(MailServer), (server) => server.getMessage(id)),
}) {}
