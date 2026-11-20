import { Effect, Schema } from "effect"
import { Query } from "spar"
import { Message } from "./domain.ts"
import { Server } from "./server/Server.ts"

export class ListQuery extends Query.Tag<ListQuery>()("inbox/List", {
  input: Schema.Void,
  success: Schema.Array(Message),
  failure: Schema.Never,
  load: () => Effect.flatMap(Effect.service(Server), (server) => server.listMessages),
  staleAfter: "1 hour",
}) {}

export class MessageQuery extends Query.Tag<MessageQuery>()("inbox/Message", {
  input: Schema.String,
  success: Schema.NullOr(Message),
  failure: Schema.Never,
  load: (id: string) => Effect.flatMap(Effect.service(Server), (server) => server.getMessage(id)),
}) {}
