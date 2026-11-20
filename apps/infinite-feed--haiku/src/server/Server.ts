import { Context, Effect, Layer } from "effect"
import { Page, Post } from "../api.ts"

const all: ReadonlyArray<Post> = Array.from({ length: 500 }, (_, index) => ({
  id: index + 1,
  title: `Post ${index + 1}`,
  body: `This is the body of post ${index + 1}.`,
}))

const pageOf = (page: number): Page => ({
  posts: all.slice((page - 1) * 20, page * 20),
  hasMore: page < 25,
})

const postOf = (id: string): Post | null => all.find((post) => String(post.id) === id) ?? null

export class Server extends Context.Service<
  Server,
  {
    readonly getPosts: (page: number) => Effect.Effect<Page>
    readonly getPost: (id: string) => Effect.Effect<Post | null>
  }
>()("infinite-feed/Server") {
  static readonly layer = Layer.succeed(
    Server,
    Server.of({
      getPosts: (page) => Effect.as(Effect.sleep("250 millis"), pageOf(page)),
      getPost: (id) => Effect.as(Effect.sleep("250 millis"), postOf(id)),
    }),
  )
}
