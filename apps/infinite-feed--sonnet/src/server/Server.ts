import { Context, Effect, Layer } from "effect"
import type { Post, PostsPage } from "../api.ts"

const pageSize = 20

const lastPage = 25

const allPosts: ReadonlyArray<Post> = Array.from({ length: 500 }, (_, index) => ({
  id: index + 1,
  title: `Post ${index + 1}`,
  body: `This is the body of post ${index + 1}.`,
}))

const pageOf = (page: number): PostsPage => ({
  posts: allPosts.slice((page - 1) * pageSize, page * pageSize),
  hasMore: page < lastPage,
})

export class Server extends Context.Service<
  Server,
  {
    readonly getPosts: (page: number) => Effect.Effect<PostsPage>
    readonly getPost: (id: string) => Effect.Effect<Post | null>
  }
>()("feed/Server") {
  static readonly layer = Layer.succeed(
    Server,
    Server.of({
      getPosts: (page) => Effect.map(Effect.sleep("250 millis"), () => pageOf(page)),
      getPost: (id) =>
        Effect.map(
          Effect.sleep("250 millis"),
          () => allPosts.find((post) => String(post.id) === id) ?? null,
        ),
    }),
  )
}
