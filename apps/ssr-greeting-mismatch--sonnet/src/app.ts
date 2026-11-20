import { Layer } from "effect"
import { Router } from "spar"
import { CountStore, countWhileCounting } from "./CountStore.ts"
import { NowQuery, TasksQuery } from "./Queries.ts"
import { Server } from "./server/Server.ts"
import { Start } from "./Start.ts"

export const Root = Start

const queries = Layer.merge(NowQuery.live, TasksQuery.live)

export const layerServer = (url: string) =>
  Layer.mergeAll(queries, CountStore.layer(), Router.Router.layerMemory(url)).pipe(
    Layer.provideMerge(Server.layer),
  )

export const layerClient = Layer.mergeAll(
  queries,
  CountStore.layer([countWhileCounting]),
  Router.Router.layerBrowser,
).pipe(Layer.provideMerge(Server.layer))
