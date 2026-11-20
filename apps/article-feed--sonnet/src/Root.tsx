import { Effect, SubscriptionRef } from "effect"
import { Reactive, compose } from "spar"
import { FeedPage } from "./FeedPage.tsx"
import { Server } from "./server/Server.ts"

const withCalls = Effect.fnUntraced(function* () {
  const server = yield* Effect.service(Server)
  const calls = yield* Reactive.fromStream(0, SubscriptionRef.changes(server.calls))

  return { calls }
})

export const Root = compose(withCalls)((props) => (
  <main>
    <h1>Articles</h1>
    <FeedPage />
    <p role="status" aria-label="Server calls">
      {props.calls}
    </p>
  </main>
))
