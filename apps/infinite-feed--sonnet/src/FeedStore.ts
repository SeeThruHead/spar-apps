import { Effect, Schema } from "effect"
import { Store } from "spar"
import { Post } from "./api.ts"
import { Server } from "./server/Server.ts"

const State = Schema.Struct({
  posts: Schema.Array(Post),
  nextPage: Schema.Int,
  loading: Schema.Boolean,
  hasMore: Schema.Boolean,
})

type State = typeof State.Type

const initialState: State = { posts: [], nextPage: 1, loading: false, hasMore: true }

const Arrival = Schema.Struct({
  page: Schema.Int,
  posts: Schema.Array(Post),
  hasMore: Schema.Boolean,
})

type Arrival = typeof Arrival.Type

const whyNotRequested = (state: State): string | null => {
  if (state.loading) return "A page is already loading"
  return state.hasMore ? null : "There are no more posts"
}

export class FeedStore extends Store.Tag<FeedStore>()("feed/Feed", {
  state: State,
  initialState,
  actions: {
    nextRequested: Store.action(
      Schema.Void,
      (state: State): State => ({ ...state, loading: true }),
      whyNotRequested,
    ),
    pageArrived: Store.action(
      Schema.Struct({
        page: Schema.Int,
        posts: Schema.Array(Post),
        hasMore: Schema.Boolean,
      }),
      (state: State, arrival: Arrival): State => ({
        posts: [...state.posts, ...arrival.posts],
        nextPage: arrival.page + 1,
        loading: false,
        hasMore: arrival.hasMore,
      }),
      (state) => (state.loading ? null : "No page is loading"),
    ),
  },
  selectors: {
    posts: Store.selector(Schema.Array(Post), (state: State) => state.posts),
    summary: Store.selector(Schema.String, (state: State) => `${state.posts.length} posts loaded`),
    loading: Store.selector(Schema.Boolean, (state: State) => state.loading),
    hasMore: Store.selector(Schema.Boolean, (state: State) => state.hasMore),
  },
}) {}

export const loadsPosts = Store.after(
  FeedStore.actions.nextRequested,
  Effect.fnUntraced(function* (_payload, state: State, send) {
    const server = yield* Effect.service(Server)
    const answer = yield* server.getPosts(state.nextPage)

    yield* send(FeedStore.actions.pageArrived, {
      page: state.nextPage,
      posts: answer.posts,
      hasMore: answer.hasMore,
    })
  }),
)
