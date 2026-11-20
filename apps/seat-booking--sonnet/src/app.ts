import "@spar/ui/styles.css"
import "./styles.css"
import { Layer } from "effect"
import { SecureRandom } from "effect/crypto"
import { Router } from "spar"
import { SeatsQuery } from "./Booking.ts"
import { BookingStore, countsDown, holdsSeats, pays, releases } from "./BookingStore.ts"
import { Server } from "./server/Server.ts"

export { Root } from "./Booking.ts"

const stores = Layer.mergeAll(
  BookingStore.layer([holdsSeats, countsDown, pays, releases]),
  SeatsQuery.live,
).pipe(Layer.provide(Server.layer))

export const layer = Layer.mergeAll(stores, Router.Router.layerBrowser).pipe(
  Layer.provide(SecureRandom.layerWebCrypto),
)
