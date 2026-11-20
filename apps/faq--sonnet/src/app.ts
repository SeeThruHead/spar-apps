import "./styles.css"
import { FaqPage } from "./Faq.tsx"
import { FaqStore } from "./FaqStore.ts"

export const Root = FaqPage

export const layer = FaqStore.layer()
