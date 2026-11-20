import { Layer } from "effect"
import { Search } from "./Search.ts"
import { SearchStore, geocodes } from "./SearchStore.ts"
import { Server } from "./server/Server.ts"
import "./styles.css"

export const Root = Search

export const layer = SearchStore.layer([geocodes]).pipe(Layer.provide(Server.layer))
