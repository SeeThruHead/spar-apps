import { Effect, Schema, pipe } from "effect"
import { Props, Reactive, Router, View } from "spar"
import { projectNameOf } from "./domain.ts"
import { IssuePage } from "./IssuePage.ts"
import { ListPage } from "./ListPage.ts"
import { Project, issueRoute, listRoute, projectIndexRoute } from "./routes.ts"
import { BlankView, ProjectBodyView, ProjectLayoutView } from "./ShellViews.tsx"

const ProjectRedirect = View.taking(
  { project: Schema.String },
  Effect.fnUntraced(function* ({ project }) {
    const router = yield* Router.Router

    yield* router.replace(listRoute, { project })

    return {}
  }),
)(BlankView)

const ProjectBody = View.connect(
  Effect.fnUntraced(function* () {
    return {
      page: yield* Router.outlet({
        routes: [
          Router.live(listRoute, ListPage),
          Router.on(issueRoute, IssuePage),
          Router.on(projectIndexRoute, ProjectRedirect),
        ],
        otherwise: BlankView,
      }),
    }
  }),
)(ProjectBodyView)

export const ProjectLayout = View.taking(
  { params: Props.Reactive(Project) },
  Effect.fnUntraced(function* ({ params }) {
    return {
      name: Reactive.map(params, (now) => projectNameOf(now.project) ?? "Project not found"),
      body: yield* pipe(
        Reactive.map(params, (now) => projectNameOf(now.project) !== null),
        Reactive.when(ProjectBody, {}),
      ),
    }
  }),
)(ProjectLayoutView)
