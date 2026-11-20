import { Effect, Schema } from "effect"
import { Store } from "spar"
import { Post, PostsPage } from "./api.ts"
import { Server } from "./server/Server.ts"

const State = Schema.Struct({
  posts: Schema.Array(Post),
  nextPage: Schema.Int,
  phase: Schema.Literals(["idle", "loading", "done"]),
  scrollY: Schema.Finite,
})

type State = typeof State.Type

const initialState: State = { posts: [], nextPage: 1, phase: "idle", scrollY: 0 }

const refuseRequest = (state: State): string | null => {
  if (state.phase === "loading") return "A page is already loading"
  if (state.phase === "done") return "There are no more posts"

  return null
}

const refuseAnswer = (state: State): string | null =>
  state.phase === "loading" ? null : "No page was asked for"

export class FeedStore extends Store.Tag<FeedStore>()("feed/FeedStore", {
  state: State,
  initialState,
  actions: {
    loadRequested: Store.action(
      Schema.Void,
      (state: State): State => ({ ...state, phase: "loading" }),
      refuseRequest,
    ),
    pageLoaded: Store.action(
      PostsPage,
      (state: State, page: PostsPage): State => ({
        ...state,
        posts: [...state.posts, ...page.posts],
        nextPage: state.nextPage + 1,
        phase: page.hasMore ? "idle" : "done",
      }),
      refuseAnswer,
    ),
    scrolled: Store.action(
      Schema.Finite,
      (state: State, scrollY: number): State => ({ ...state, scrollY }),
    ),
  },
  selectors: {
    posts: Store.selector(Schema.Array(Post), (state: State) => state.posts),
    count: Store.selector(Schema.Int, (state: State) => state.posts.length),
    loading: Store.selector(Schema.Boolean, (state: State) => state.phase === "loading"),
    more: Store.selector(Schema.Boolean, (state: State) => state.phase !== "done"),
    done: Store.selector(Schema.Boolean, (state: State) => state.phase === "done"),
    scrollY: Store.selector(Schema.Finite, (state: State) => state.scrollY),
  },
}) {}

export const loadsPages = Store.after(
  FeedStore.actions.loadRequested,
  Effect.fnUntraced(function* (_payload, state: State, send) {
    const server = yield* Server
    const page = yield* server.getPosts(state.nextPage)

    yield* send(FeedStore.actions.pageLoaded, page)
  }),
)
