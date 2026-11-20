import "./styles.css"
import { Layer } from "effect"
import { Finder } from "./Finder.ts"
import { FinderStore, loadDetails } from "./FinderStore.ts"
import { Server } from "./server/Server.ts"

export const Root = Finder

export const layer = FinderStore.layer([loadDetails]).pipe(Layer.provide(Server.layer))
