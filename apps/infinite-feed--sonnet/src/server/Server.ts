import { Context, Effect, Layer } from "effect"
import type { Post, PostsPage } from "../api.ts"

const pageSize = 20
const total = 500
const lastPage = total / pageSize

const postOf = (id: number): Post => ({
  id,
  title: `Post ${id}`,
  body: `This is the body of post ${id}.`,
})

const allPosts: ReadonlyArray<Post> = Array.from({ length: total }, (_, index) => postOf(index + 1))

export class Server extends Context.Service<
  Server,
  {
    readonly getPosts: (page: number) => Effect.Effect<PostsPage>
    readonly getPost: (id: number) => Effect.Effect<Post | undefined>
  }
>()("feed/Server") {
  static readonly layer = Layer.succeed(
    Server,
    Server.of({
      getPosts: (page) =>
        Effect.as(Effect.sleep("250 millis"), {
          posts: allPosts.slice((page - 1) * pageSize, page * pageSize),
          hasMore: page < lastPage,
        }),
      getPost: (id) => Effect.as(Effect.sleep("250 millis"), allPosts[id - 1]),
    }),
  )
}
