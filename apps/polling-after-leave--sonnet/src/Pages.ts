import { Effect, Schema, pipe } from "effect"
import { Props, Reactive, Router, View } from "spar"
import { BuildsQuery } from "./BuildsQuery.ts"
import { CallsStore } from "./CallsStore.ts"
import { Build } from "./domain.ts"
import {
  AboutPageView,
  BuildRowView,
  BuildsPageView,
  MissingView,
  ResultsView,
  RootView,
} from "./PagesView.tsx"
import { aboutRoute, buildsRoute } from "./routes.ts"

const chrome = Effect.gen(function* () {
  const router = yield* Router.Router
  const calls = yield* CallsStore

  return {
    builds: router.link(buildsRoute, {}),
    about: router.link(aboutRoute, {}),
    calls: calls.select.count,
  }
})

const poll = (refetch: Effect.Effect<unknown>) =>
  Effect.forever(Effect.andThen(Effect.sleep("1 second"), refetch))

const ResultsPanel = View.taking(
  { builds: Props.Reactive(Schema.Array(Build)) },
  Effect.fnUntraced(function* ({ builds }) {
    return {
      running: Reactive.map(builds, (all) => all.filter((one) => one.status === "Running").length),
      rows: yield* pipe(
        builds,
        Reactive.mapBy(
          (one: typeof Build.Type) => one.id,
          BuildRowView,
          (one) => ({
            id: Reactive.map(one, (now) => now.id),
            project: Reactive.map(one, (now) => now.project),
            status: Reactive.map(one, (now) => now.status),
          }),
        ),
      ),
    }
  }),
)(ResultsView)

export const BuildsPage = View.connect(
  Effect.fnUntraced(function* () {
    const shown = yield* chrome
    const handle = yield* BuildsQuery.ask()

    yield* Effect.forkScoped(poll(handle.refetch))

    const builds = Reactive.map(
      handle.value,
      (found): ReadonlyArray<typeof Build.Type> => found ?? [],
    )
    const loaded = Reactive.map(handle.value, (found) => found !== null)

    return {
      ...shown,
      loading: Reactive.map(loaded, (is) => (is ? "" : "Loading builds…")),
      table: yield* pipe(loaded, Reactive.when(ResultsPanel, { builds })),
    }
  }),
)(BuildsPageView)

export const AboutPage = View.connect(() => chrome)(AboutPageView)

export const Root = View.connect(
  Effect.fnUntraced(function* () {
    return {
      page: yield* Router.outlet({
        routes: [Router.on(buildsRoute, BuildsPage), Router.on(aboutRoute, AboutPage)],
        otherwise: MissingView,
      }),
    }
  }),
)(RootView)
