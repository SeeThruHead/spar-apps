import { Effect, pipe, Schema } from "effect"
import { Reactive, UiState, View } from "spar"
import { Feed } from "./Feed.ts"
import { RootView } from "./FeedView.tsx"
import { Server } from "./server/Server.ts"
import "./styles.css"

export const Root = View.connect(
  Effect.fnUntraced(function* () {
    const server = yield* Server
    const reloads = yield* UiState.make("reloads", Schema.Int, 0)

    return {
      calls: Reactive.fromSubscriptionRef(server.calls),
      onReload: UiState.update(reloads, (count) => count + 1),
      feed: yield* pipe(
        Reactive.map(reloads, (count) => [count]),
        Reactive.mapBy(
          (count: number) => String(count),
          Feed,
          () => ({}),
        ),
      ),
    }
  }),
)(RootView)

export const layer = Server.layer
