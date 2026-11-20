import { Layer } from "effect"
import "./styles.css"
import { Locator } from "./Locator.ts"
import { Atlas } from "./server/Atlas.ts"
import { GeocodeQuery, SearchStore } from "./Search.ts"

export const Root = Locator

export const layer = Layer.mergeAll(
  SearchStore.layer(),
  GeocodeQuery.live.pipe(Layer.provide(Atlas.layer)),
)
