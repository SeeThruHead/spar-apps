import { Effect, Schema } from "effect"
import { Query } from "spar"
import { Server } from "./server/Server.ts"

export const Answer = Schema.Struct({
  found: Schema.Boolean,
  title: Schema.String,
  body: Schema.String,
})

const idOf = (text: string): number => (/^[0-9]+$/.test(text) ? Number(text) : 0)

export class PostQuery extends Query.Tag<PostQuery>()("feed/Post", {
  input: Schema.String,
  success: Answer,
  failure: Schema.String,
  load: (id: string) =>
    Effect.flatMap(Effect.service(Server), (server) =>
      Effect.map(server.getPost(idOf(id)), (post) =>
        post === undefined
          ? { found: false, title: "", body: "" }
          : { found: true, title: post.title, body: post.body },
      ),
    ),
  staleAfter: "1 minute",
}) {}
