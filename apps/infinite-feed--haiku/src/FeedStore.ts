import { Effect, Schema } from "effect"
import { Store } from "spar"
import { Page, Post } from "./api.ts"
import { Server } from "./server/Server.ts"

const State = Schema.Struct({
  posts: Schema.Array(Post),
  hasMore: Schema.Boolean,
  loading: Schema.Boolean,
  scrollY: Schema.Finite,
})

type State = typeof State.Type

const initialState: State = { posts: [], hasMore: true, loading: false, scrollY: 0 }

const whyNotLoad = (state: State): string | null => {
  if (state.loading) return "A page is already loading"
  if (!state.hasMore) return "There are no more posts"
  return null
}

export class FeedStore extends Store.Tag<FeedStore>()("feed/FeedStore", {
  state: State,
  initialState,
  actions: {
    loadRequested: Store.action(
      Schema.Void,
      (state: State): State => ({ ...state, loading: true }),
      (state) => whyNotLoad(state),
    ),
    pageArrived: Store.action(
      Page,
      (state: State, page: Page): State => ({
        ...state,
        posts: [...state.posts, ...page.posts],
        hasMore: page.hasMore,
        loading: false,
      }),
    ),
    scrolled: Store.action(
      Schema.Finite,
      (state: State, scrollY: number): State => ({ ...state, scrollY }),
    ),
  },
  selectors: {
    posts: Store.selector(Schema.Array(Post), (state: State) => state.posts),
    hasMore: Store.selector(Schema.Boolean, (state: State) => state.hasMore),
    loading: Store.selector(Schema.Boolean, (state: State) => state.loading),
    canLoad: Store.selector(Schema.Boolean, (state: State) => !state.loading && state.hasMore),
    scrollY: Store.selector(Schema.Finite, (state: State) => state.scrollY),
  },
}) {}

export const loadsPage = Store.afterLeading(
  FeedStore.actions.loadRequested,
  Effect.fnUntraced(function* (_payload, state: State, send) {
    const server = yield* Effect.service(Server)
    const page = Math.floor(state.posts.length / 20) + 1
    const answer = yield* server.getPosts(page)

    yield* send(FeedStore.actions.pageArrived, answer)
  }),
)
