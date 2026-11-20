import "./styles.css"
import { Layer } from "effect"
import { Router } from "spar"
import { IssueQuery, IssuesQuery } from "./Queries.ts"
import { Server } from "./server/Server.ts"
import { Shell } from "./Shell.ts"

export const Root = Shell

export const layer = Layer.mergeAll(IssuesQuery.live, IssueQuery.live).pipe(
  Layer.provideMerge(Layer.mergeAll(Server.layer, Router.Router.layerBrowser)),
)
