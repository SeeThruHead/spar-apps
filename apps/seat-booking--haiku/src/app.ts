import { Effect, Layer } from "effect"
import { Router, View } from "spar"
import "@spar/ui/styles.css"
import "./styles.css"
import { AppView } from "./AppView.tsx"
import { ChoosingPage } from "./Choosing.ts"
import { BookingStore, reactions } from "./BookingStore.ts"
import { PayPage } from "./Pay.ts"
import { home, payRoute } from "./routes.ts"
import { SeatsQuery } from "./SeatsQuery.ts"
import { Server } from "./server/Server.ts"

export const Root = View.connect(
  Effect.fnUntraced(function* () {
    const router = yield* Router.Router

    yield* router.replace(home, {})

    return {
      page: yield* Router.outlet({
        routes: [Router.on(home, ChoosingPage), Router.on(payRoute, PayPage)],
        otherwise: ChoosingPage,
      }),
    }
  }),
)(AppView)

const services = Layer.merge(Server.layer, Router.Router.layerBrowser)

const stores = Layer.merge(BookingStore.layer(reactions), SeatsQuery.live)

export const layer = Layer.merge(services, Layer.provide(stores, services))
