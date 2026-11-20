import { Layer } from "effect"
import { Counter } from "./Counter.ts"
import { CounterStore, resetOnClick } from "./CounterStore.ts"
import { Server } from "./server/Server.ts"
import "./styles.css"

export const Root = Counter

export const layer = CounterStore.layer([resetOnClick]).pipe(Layer.provide(Server.layer))
