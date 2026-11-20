import { Effect } from "effect"
import { Props, Router, compose, withProps } from "spar"
import type { Reactive } from "spar"
import { Post } from "./api.ts"
import { postRoute } from "./routes.ts"

const withPostLink = Effect.fnUntraced(function* (props: {
  readonly post: Reactive.Reactive<Post>
}) {
  const router = yield* Router.Router
  const post = yield* props.post.get

  return {
    link: router.link(postRoute, { id: String(post.id) }),
    title: post.title,
    body: post.body,
  }
})

export const PostItem = compose(
  withProps({ post: Props.Reactive(Post) }),
  withPostLink,
)((props) => (
  <li class="post">
    <a href={props.link.href} onClick={props.link.onClick}>
      {props.title}
    </a>
    <p>{props.body}</p>
  </li>
))
