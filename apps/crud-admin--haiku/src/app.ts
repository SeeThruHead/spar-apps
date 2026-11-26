import "@spar/ui/styles.css"
import "./styles.css"
import { StaffPage } from "./Staff.tsx"
import { StaffStore } from "./StaffStore.ts"

export const Root = StaffPage

export const layer = StaffStore.layer
