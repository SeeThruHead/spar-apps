import "./styles.css"
import { CountersStore } from "./CountersStore.ts"
import { Root as PageRoot } from "./Page.tsx"

export const Root = PageRoot

export const layer = CountersStore.layer
