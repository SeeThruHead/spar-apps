import "./styles.css"
import { WorkspaceStore } from "./WorkspaceStore.ts"
import { Workspace } from "./Workspace.tsx"

export const Root = Workspace

export const layer = WorkspaceStore.layer
