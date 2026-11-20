import { Effect, Schema } from "effect"
import { Reactive, Router, View } from "spar"
import { PostQuery } from "./queries.ts"
import { home } from "./routes.ts"
import { PostView } from "./PostView.tsx"

export const PostPage = View.taking(
  { id: Schema.String },
  Effect.fnUntraced(function* ({ id }) {
    const post = yield* PostQuery.ask(id)
    const router = yield* Router.Router

    return {
      loading: Reactive.map(post.value, (found) => (found === null ? "Loading post…" : "")),
      heading: Reactive.map(post.value, (found) => {
        if (found === null) return ""
        if (found.post === null) return "Post not found"

        return found.post.title
      }),
      body: Reactive.map(post.value, (found) => found?.post?.body ?? ""),
      back: router.link(home, {}),
    }
  }),
)(PostView)
