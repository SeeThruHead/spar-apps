import { Effect, Schedule, Stream, pipe } from "effect"
import { Reactive, View } from "spar"
import { ArticleList } from "./ArticleList.ts"
import { FeedView, LoadingView } from "./FeedView.tsx"
import { ArticlesQuery } from "./queries.ts"
import { Server } from "./server/Server.ts"

const LoadingStatus = View.connect(() => Effect.succeed({ text: "Loading articles" }))(LoadingView)

export const Feed = View.connect(
  Effect.fnUntraced(function* () {
    const articles = yield* ArticlesQuery.ask()
    const server = yield* Server
    const calls = yield* Reactive.fromStream(
      0,
      Stream.fromSchedule(Schedule.spaced("100 millis")).pipe(
        Stream.mapEffect(() => server.calls),
      ),
    )

    return {
      status: yield* pipe(articles.loading, Reactive.when(LoadingStatus, {})),
      list: yield* pipe(
        Reactive.map(articles.loading, (now) => !now),
        Reactive.when(ArticleList, {
          articles: Reactive.map(articles.value, (loaded) => loaded ?? []),
        }),
      ),
      calls: Reactive.map(calls, (count) => String(count)),
      onReload: articles.refetch,
    }
  }),
)(FeedView)
