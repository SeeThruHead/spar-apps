import { Layer } from "effect"
import { SecureRandom } from "effect/crypto"
import { Dashboard } from "./Dashboard.ts"
import {
  ActivityQuery,
  BillingQuery,
  MeQuery,
  NotificationsQuery,
  TeamQuery,
} from "./Queries.ts"
import { Server } from "./server/Server.ts"
import "./styles.css"

export const Root = Dashboard

export const layer = Layer.mergeAll(
  MeQuery.live,
  TeamQuery.live,
  NotificationsQuery.live,
  BillingQuery.live,
  ActivityQuery.live,
).pipe(Layer.provide(Server.layer), Layer.provide(SecureRandom.layerWebCrypto))
