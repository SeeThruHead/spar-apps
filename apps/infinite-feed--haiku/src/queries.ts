import { Effect, Schema } from "effect"
import { Query } from "spar"
import { Post, PostsPage } from "./domain.ts"
import { Posts } from "./server/Posts.ts"

export class PostsQuery extends Query.Tag<PostsQuery>()("feed/Pages", {
  input: Schema.Int,
  success: PostsPage,
  failure: Schema.String,
  load: (page: number) =>
    Effect.flatMap(Effect.service(Posts), (posts) =>
      Effect.map(posts.getPosts(page), (answer) => ({ page, ...answer })),
    ),
  staleAfter: "1 hour",
  dropAfter: "1 hour",
  keepAtMost: 1000,
}) {}

export class PostQuery extends Query.Tag<PostQuery>()("feed/Post", {
  input: Schema.String,
  success: Schema.Struct({ post: Schema.NullOr(Post) }),
  failure: Schema.String,
  load: (id: string) =>
    Effect.flatMap(Effect.service(Posts), (posts) =>
      Effect.map(posts.getPost(Number(id)), (found) => ({ post: found ?? null })),
    ),
}) {}
