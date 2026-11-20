import { For, Reactive, Show, compose, withEffect, withStore } from "spar"
import { FeedStore } from "./FeedStore.ts"
import { watchFeed } from "./FeedWatch.ts"
import { PostItem } from "./PostItem.tsx"

export const FeedPage = compose(
  withStore(FeedStore, (store) => ({
    posts: store.select.posts,
    summary: store.select.summary,
    loading: store.select.loading,
    more: store.select.hasMore,
    finished: Reactive.map(store.select.hasMore, (more) => !more),
    onMore: store.commands.nextRequested(),
  })),
  withEffect(() => watchFeed),
)((props) => (
  <main class="feed">
    <h1>Feed</h1>
    <p role="status" aria-label="Loaded posts">
      {props.summary}
    </p>
    <ul aria-label="Posts">
      <For each={props.posts} by={(post) => String(post.id)}>
        {(post) => <PostItem post={post} />}
      </For>
    </ul>
    <div class="end">
      <Show when={props.loading}>
        <p>Loading posts…</p>
      </Show>
      <Show when={props.more}>
        <button type="button" disabled={props.loading} onClick={props.onMore}>
          Load more
        </button>
      </Show>
      <Show when={props.finished}>
        <p>No more posts</p>
      </Show>
    </div>
  </main>
))
