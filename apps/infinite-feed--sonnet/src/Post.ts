import { Effect, Schema, pipe } from "effect"
import { Query, Reactive, Router, View } from "spar"
import { FoundPost } from "./api.ts"
import { PostContentView, PostLoadingView, PostMissingView, PostPageView } from "./PostView.tsx"
import { home } from "./routes.ts"
import { Server } from "./server/Server.ts"

export class PostQuery extends Query.Tag<PostQuery>()("feed/Post", {
  input: Schema.String,
  success: FoundPost,
  failure: Schema.Never,
  load: (id: string) =>
    Effect.flatMap(Effect.service(Server), (server) =>
      Effect.map(server.getPost(id), (post) => ({ post })),
    ),
  staleAfter: "30 seconds",
}) {}

export const PostPage = View.taking(
  { id: Schema.String },
  Effect.fnUntraced(function* ({ id }) {
    const query = yield* PostQuery.ask(id)
    const router = yield* Router.Router

    return {
      loading: yield* pipe(
        Reactive.map(query.value, (found) => found === null),
        Reactive.when(PostLoadingView, {}),
      ),
      content: yield* pipe(
        Reactive.map(query.value, (found) => found !== null && found.post !== null),
        Reactive.when(PostContentView, {
          title: Reactive.map(query.value, (found) => found?.post?.title ?? ""),
          body: Reactive.map(query.value, (found) => found?.post?.body ?? ""),
        }),
      ),
      missing: yield* pipe(
        Reactive.map(query.value, (found) => found !== null && found.post === null),
        Reactive.when(PostMissingView, {}),
      ),
      home: router.link(home, {}),
    }
  }),
)(PostPageView)
