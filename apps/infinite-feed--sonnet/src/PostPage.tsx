import { Schema } from "effect"
import { Reactive, Router, Show, compose, withHandlers, withProps, withQuery, withStore } from "spar"
import { PostQuery } from "./PostQuery.ts"
import { home } from "./routes.ts"

export const PostPage = compose(
  withProps({ id: Schema.String }),
  withQuery("post", PostQuery, (props) => props.id),
  withHandlers((props) => ({
    loading: Reactive.map(props.post.value, (answer) => answer === null),
    shown: Reactive.map(props.post.value, (answer) => answer?.found === true),
    missing: Reactive.map(props.post.value, (answer) => answer !== null && !answer.found),
    title: Reactive.map(props.post.value, (answer) => answer?.title ?? ""),
    body: Reactive.map(props.post.value, (answer) => answer?.body ?? ""),
  })),
  withStore(Router.Router, (router) => ({ back: router.link(home, {}) })),
)((props) => (
  <main class="post-page">
    <Show when={props.loading}>
      <p>Loading post…</p>
    </Show>
    <Show when={props.shown}>
      <article>
        <h1>{props.title}</h1>
        <p>{props.body}</p>
      </article>
    </Show>
    <Show when={props.missing}>
      <h1>Post not found</h1>
    </Show>
    <a href={props.back.href} onClick={props.back.onClick}>
      Back to feed
    </a>
  </main>
))
