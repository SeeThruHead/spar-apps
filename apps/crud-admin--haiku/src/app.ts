import "@spar/ui/styles.css"
import "./styles.css"
import { Staff } from "./Staff.ts"
import { StaffStore } from "./StaffStore.ts"

export const Root = Staff
export const layer = StaffStore.layer()
