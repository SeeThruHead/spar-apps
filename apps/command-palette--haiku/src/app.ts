import "./styles.css"
import { WorkspaceStore, toastTimer } from "./WorkspaceStore.ts"

export { Root } from "./Workspace.tsx"

export const layer = WorkspaceStore.layer([toastTimer])
