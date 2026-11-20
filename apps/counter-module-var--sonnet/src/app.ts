import { CounterStore } from "./CounterStore.ts"
import { Page } from "./Page.tsx"
import "./styles.css"

export const Root = Page

export const layer = CounterStore.layer()
