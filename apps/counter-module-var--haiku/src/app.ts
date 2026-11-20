import { CounterStore } from "./CounterStore.ts"
import { Root as CountersRoot } from "./Counters.tsx"
import "./styles.css"

export const Root = CountersRoot

export const layer = CounterStore.layer()
