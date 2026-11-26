import { CountersPage } from "./Counters.tsx"
import { CounterStore } from "./CounterStore.ts"
import "./styles.css"

export const Root = CountersPage

export const layer = CounterStore.layer
