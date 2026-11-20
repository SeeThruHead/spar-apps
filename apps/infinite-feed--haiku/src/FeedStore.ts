import { Schema } from "effect"
import { Store } from "spar"
import { Post, PostsPage } from "./domain.ts"

const FeedState = Schema.Struct({
  posts: Schema.Array(Post),
  loaded: Schema.Int,
  wanted: Schema.Int,
  done: Schema.Boolean,
})

type FeedState = typeof FeedState.Type

const initialState: FeedState = { posts: [], loaded: 0, wanted: 1, done: false }

const moreRefusal = (state: FeedState): string | null => {
  if (state.done) return "There are no more posts"
  if (state.wanted !== state.loaded) return "A page is already loading"

  return null
}

const arrivalRefusal = (state: FeedState, arrived: PostsPage): string | null =>
  arrived.page === state.loaded + 1 ? null : "That page is already in the list"

export class FeedStore extends Store.Tag<FeedStore>()("feed/Feed", {
  state: FeedState,
  initialState,
  actions: {
    pageArrived: Store.action(
      PostsPage,
      (state: FeedState, arrived: PostsPage): FeedState => ({
        posts: [...state.posts, ...arrived.posts],
        loaded: arrived.page,
        wanted: state.wanted,
        done: !arrived.hasMore,
      }),
      arrivalRefusal,
    ),
    moreAsked: Store.action(
      Schema.Void,
      (state: FeedState): FeedState => ({ ...state, wanted: state.loaded + 1 }),
      moreRefusal,
    ),
  },
  selectors: {
    posts: Store.selector(Schema.Array(Post), (state: FeedState) => state.posts),
    count: Store.selector(Schema.Int, (state: FeedState) => state.posts.length),
    waiting: Store.selector(Schema.Boolean, (state: FeedState) => state.wanted !== state.loaded),
    done: Store.selector(Schema.Boolean, (state: FeedState) => state.done),
    wanted: Store.selector(Schema.Int, (state: FeedState) => state.wanted),
    canLoadMore: Store.selector(
      Schema.Boolean,
      (state: FeedState) => !state.done && state.wanted === state.loaded,
    ),
  },
}) {}
