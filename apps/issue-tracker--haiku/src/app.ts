import "./styles.css"
import { Layer } from "effect"
import { Router } from "spar"
import { Shell } from "./Pages.ts"
import { IssueQuery, IssuesQuery } from "./queries.ts"
import { Tracker } from "./server/Tracker.ts"

export const Root = Shell

export const layer = Layer.mergeAll(IssuesQuery.live, IssueQuery.live).pipe(
  Layer.provideMerge(Layer.mergeAll(Tracker.layer, Router.Router.layerBrowser)),
)
