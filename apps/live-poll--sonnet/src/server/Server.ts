import { Context, Effect, Layer, Schedule, Stream } from "effect"
import { OPTIONS } from "../poll.ts"
import { hasVoted, markVoted, readCounts, writeCounts } from "./storage.ts"

export type Answer = "accepted" | "refused"

export class Server extends Context.Service<
  Server,
  {
    readonly castVote: (option: string) => Effect.Effect<Answer>
    readonly results: Stream.Stream<ReadonlyArray<number>>
  }
>()("poll/Server") {
  static readonly layer = Layer.succeed(
    Server,
    Server.of({
      castVote: Effect.fn("Server.castVote")(function* (option: string) {
        yield* Effect.sleep("300 millis")

        return yield* Effect.sync((): Answer => {
          const index = OPTIONS.indexOf(option)

          if (hasVoted() || index < 0) return "refused"

          writeCounts(readCounts().map((count, at) => (at === index ? count + 1 : count)))
          markVoted()

          return "accepted"
        })
      }),
      results: Stream.fromSchedule(Schedule.spaced("1 second")).pipe(
        Stream.mapEffect(() => Effect.sync(readCounts)),
      ),
    }),
  )
}
