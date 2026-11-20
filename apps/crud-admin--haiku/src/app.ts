import { StaffPage } from "./StaffPage.tsx"
import { StaffStore } from "./StaffStore.ts"
import "./styles.css"

export const Root = StaffPage

export const layer = StaffStore.layer()
