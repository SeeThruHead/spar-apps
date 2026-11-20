import { Layer } from "effect"
import { Counter } from "./Counter.ts"
import { CounterStore, resetOnServer } from "./CounterStore.ts"
import { Server } from "./server/Server.ts"
import "./styles.css"

export const Root = Counter

export const layer = Layer.provide(CounterStore.layer([resetOnServer]), Server.layer)
