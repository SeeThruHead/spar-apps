import "./styles.css"
import { StaffPage } from "./StaffPage.tsx"
import { StaffStore } from "./Staff.ts"

export const Root = StaffPage

export const layer = StaffStore.layer()
