import { Effect, pipe } from "effect"
import { Reactive, View } from "spar"
import type { Build } from "./Build.ts"
import { BuildsQuery } from "./BuildsQuery.ts"
import { BuildRowView, BuildsView, LoadingView, TableView } from "./BuildsView.tsx"

export const BuildsPage = View.connect(
  Effect.fnUntraced(function* () {
    const query = yield* BuildsQuery.ask()

    yield* Effect.forkScoped(
      Effect.forever(Effect.sleep("1000 millis").pipe(Effect.andThen(query.refetch))),
    )

    const rows = yield* pipe(
      Reactive.map(query.value, (loaded) => loaded ?? []),
      Reactive.mapBy(
        (build: Build) => build.build,
        BuildRowView,
        (build, key) => ({
          build: key,
          project: Reactive.map(build, (now) => now.project),
          status: Reactive.map(build, (now) => now.status),
        }),
      ),
    )

    const loading = yield* pipe(
      Reactive.map(query.value, (loaded) => loaded === null),
      Reactive.when(LoadingView, {}),
    )

    const table = yield* pipe(
      Reactive.map(query.value, (loaded) => loaded !== null),
      Reactive.when(TableView, {
        rows,
        running: Reactive.map(
          query.value,
          (loaded) => (loaded ?? []).filter((build) => build.status === "Running").length,
        ),
      }),
    )

    return { loading, table }
  }),
)(BuildsView)
