import { Effect } from "effect"
import { Router, View } from "spar"
import { BuildsPage } from "./Builds.ts"
import { BuildCalls } from "./BuildCalls.ts"
import { AboutView, FrameView } from "./Pages.tsx"
import { aboutRoute, homeRoute } from "./routes.ts"

const markCurrent = (on: boolean): "page" | undefined => (on ? "page" : undefined)

const chrome = (current: "builds" | "about") =>
  Effect.gen(function* () {
    const router = yield* Router.Router
    const calls = yield* BuildCalls
    const home = router.link(homeRoute, {})
    const about = router.link(aboutRoute, {})

    return {
      buildsHref: home.href,
      buildsClick: home.onClick,
      buildsCurrent: markCurrent(current === "builds"),
      aboutHref: about.href,
      aboutClick: about.onClick,
      aboutCurrent: markCurrent(current === "about"),
      calls: calls.select.count,
    }
  })

export const BuildsScreen = View.connect(
  Effect.fnUntraced(function* () {
    const info = yield* chrome("builds")
    const content = yield* View.child(BuildsPage, {})

    return { ...info, content }
  }),
)(FrameView)

export const AboutScreen = View.connect(
  Effect.fnUntraced(function* () {
    const info = yield* chrome("about")
    const content = yield* View.child(AboutView, {})

    return { ...info, content }
  }),
)(FrameView)
