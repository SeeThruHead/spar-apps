import { Layer } from "effect"
import "./styles.css"
import { Finder } from "./Finder.ts"
import { FinderStore, loadDetails } from "./FinderStore.ts"
import { StoreServer } from "./server/StoreServer.ts"

export const Root = Finder

export const layer = FinderStore.layer([loadDetails]).pipe(Layer.provide(StoreServer.layer))
