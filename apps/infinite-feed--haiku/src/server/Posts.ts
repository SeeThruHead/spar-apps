import { Context, Effect, Layer } from "effect"
import type { Post } from "../domain.ts"

export type PostsAnswer = { posts: Array<Post>; hasMore: boolean }

export class Posts extends Context.Service<
  Posts,
  {
    readonly getPosts: (page: number) => Effect.Effect<PostsAnswer>
    readonly getPost: (id: number) => Effect.Effect<Post | undefined>
  }
>()("feed/Posts") {}

const all: Array<Post> = Array.from({ length: 500 }, (_, index) => ({
  id: index + 1,
  title: `Post ${index + 1}`,
  body: `This is the body of post ${index + 1}.`,
}))

export const PostsLive = Layer.succeed(
  Posts,
  Posts.of({
    getPosts: (page) =>
      Effect.as(Effect.sleep("250 millis"), {
        posts: all.slice((page - 1) * 20, page * 20),
        hasMore: page < 25,
      }),
    getPost: (id) => Effect.as(Effect.sleep("250 millis"), all.find((post) => post.id === id)),
  }),
)
