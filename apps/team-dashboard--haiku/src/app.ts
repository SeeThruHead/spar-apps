import "./styles.css"
import { Layer } from "effect"
import { SecureRandom } from "effect/crypto"
import { Dashboard } from "./Dashboard.ts"
import { ActivityQuery, BillingQuery, MeQuery, NotificationsQuery, TeamQuery } from "./queries.ts"
import { DashboardServer } from "./server/DashboardServer.ts"

export const Root = Dashboard

export const layer = Layer.mergeAll(
  MeQuery.live,
  TeamQuery.live,
  NotificationsQuery.live,
  BillingQuery.live,
  ActivityQuery.live,
).pipe(
  Layer.provide(DashboardServer.layer),
  Layer.provide(SecureRandom.layerWebCrypto),
)
