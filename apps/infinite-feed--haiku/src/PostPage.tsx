import { Effect, Schema } from "effect"
import { Query, Reactive, Router, Show, compose, withProps, withQuery, withStore } from "spar"
import type { Post } from "./api.ts"
import { PostQuery } from "./PostQuery.ts"
import { feedRoute } from "./routes.ts"

const withPostView = (props: { readonly post: Query.Handle<Post, null> }) =>
  Effect.map(Reactive.zip(props.post.status, props.post.value), (pair) => ({
    loading: Reactive.map(pair, ([status]) => status !== "loaded"),
    found: Reactive.map(pair, ([status, post]) => status === "loaded" && post !== null),
    missing: Reactive.map(pair, ([status, post]) => status === "loaded" && post === null),
    title: Reactive.map(props.post.value, (post) => post?.title ?? ""),
    body: Reactive.map(props.post.value, (post) => post?.body ?? ""),
  }))

export const PostPage = compose(
  withProps({ id: Schema.String }),
  withQuery("post", PostQuery, (props) => props.id),
  withPostView,
  withStore(Router.Router, (router) => ({ back: router.link(feedRoute, {}) })),
)((props) => (
  <article class="post-page">
    <Show when={props.loading}>
      <p>Loading post…</p>
    </Show>
    <Show when={props.found}>
      <div>
        <h1>{props.title}</h1>
        <p>{props.body}</p>
      </div>
    </Show>
    <Show when={props.missing}>
      <h1>Post not found</h1>
    </Show>
    <p>
      <a href={props.back.href} onClick={props.back.onClick}>
        Back to feed
      </a>
    </p>
  </article>
))
