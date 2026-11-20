import "@spar/ui/styles.css"
import "./styles.css"
import { Layer } from "effect"
import { Router } from "spar"
import { Frame } from "./Frame.ts"
import { NotificationsQuery, ProfileQuery, SessionsQuery } from "./queries.ts"
import { Server } from "./server/Server.ts"
import { SettingsStoreLive } from "./SettingsStore.ts"

export const Root = Frame

const queries = Layer.mergeAll(ProfileQuery.live, NotificationsQuery.live, SessionsQuery.live)

export const layer = Layer.mergeAll(SettingsStoreLive, Router.Router.layerBrowser).pipe(
  Layer.provideMerge(queries),
  Layer.provideMerge(Server.layer),
)
