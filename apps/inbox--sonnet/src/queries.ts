import { Effect, Schema } from "effect"
import { Query } from "spar"
import { Message, ServerUnreachable } from "./api.ts"
import { Server } from "./server/Server.ts"

export class MessagesQuery extends Query.Tag<MessagesQuery>()("mail/Messages", {
  input: Schema.Void,
  success: Schema.Array(Message),
  failure: ServerUnreachable,
  load: () => Effect.flatMap(Effect.service(Server), (server) => server.listMessages),
  staleAfter: "24 hours",
}) {}

export class MessageQuery extends Query.Tag<MessageQuery>()("mail/Message", {
  input: Schema.String,
  success: Schema.Array(Message),
  failure: ServerUnreachable,
  load: (id: string) =>
    Effect.map(
      Effect.flatMap(Effect.service(Server), (server) => server.getMessage(id)),
      (message) => (message === null ? [] : [message]),
    ),
}) {}
