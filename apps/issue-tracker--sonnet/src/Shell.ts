import { Effect } from "effect"
import { Router, View } from "spar"
import { ProjectLayout } from "./ProjectPages.ts"
import { home, listRoute, projectRoute } from "./routes.ts"
import { HomeView, NotFoundView, ShellView } from "./ShellViews.tsx"

export const Shell = View.connect(
  Effect.fnUntraced(function* () {
    const router = yield* Router.Router

    return {
      home: router.link(home, {}),
      web: router.link(listRoute, { project: "web" }),
      api: router.link(listRoute, { project: "api" }),
      page: yield* Router.outlet({
        routes: [Router.on(home, HomeView), Router.live(projectRoute, ProjectLayout)],
        otherwise: NotFoundView,
      }),
    }
  }),
)(ShellView)
