import "./styles.css"
import { CounterStore } from "./CounterStore.ts"
import { Page } from "./Page.ts"

export const Root = Page

export const layer = CounterStore.layer()
