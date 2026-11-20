import "./styles.css"
import { AppStore, clearToast } from "./AppStore.ts"
import { Workspace } from "./Workspace.tsx"

export const Root = Workspace

export const layer = AppStore.layer([clearToast])
