import { Effect, Schema } from "effect"
import { Query } from "spar"
import { Post } from "./api.ts"
import { Server } from "./server/Server.ts"

export class PostQuery extends Query.Tag<PostQuery>()("feed/Post", {
  input: Schema.String,
  success: Schema.NullOr(Post),
  failure: Schema.Never,
  load: (id: string) => Effect.flatMap(Effect.service(Server), (server) => server.getPost(id)),
  staleAfter: "10 minutes",
}) {}
