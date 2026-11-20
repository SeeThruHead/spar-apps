import { Schema } from "effect"
import {
  Reactive,
  Router,
  Show,
  compose,
  withEffect,
  withProps,
  withQuery,
  withStore,
} from "spar"
import { MessageQuery } from "./queries.ts"
import { listRoute } from "./routes.ts"
import { ViewStore } from "./ViewStore.ts"

export const MessagePage = compose(
  withProps({ id: Schema.String }),
  withQuery("message", MessageQuery, (props) => Number(props.id)),
  withStore(ViewStore, (view) => ({ opened: view.commands.opened })),
  withEffect((props) => props.opened(Number(props.id))),
  withStore(Router.Router, (router) => ({ back: router.link(listRoute, {}) })),
)((props) => (
  <article>
    <p>
      <a href={props.back.href} onClick={props.back.onClick}>
        Back to inbox
      </a>
    </p>
    <Show when={Reactive.map(props.message.status, (status) => status !== "loaded")}>
      <p>Loading message</p>
    </Show>
    <Show when={Reactive.map(props.message.status, (status) => status === "loaded")}>
      <div>
        <Show when={Reactive.map(props.message.value, (found) => found !== null)}>
          <div>
            <h1>{Reactive.map(props.message.value, (found) => found?.subject ?? "")}</h1>
            <p>From: {Reactive.map(props.message.value, (found) => found?.from ?? "")}</p>
            <p>{Reactive.map(props.message.value, (found) => found?.body ?? "")}</p>
          </div>
        </Show>
        <Show when={Reactive.map(props.message.value, (found) => found === null)}>
          <h1>Message not found</h1>
        </Show>
      </div>
    </Show>
  </article>
))
