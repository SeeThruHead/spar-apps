import "./styles.css"
import { Workspace } from "./Workspace.tsx"
import { WorkspaceStore, reactions } from "./WorkspaceStore.ts"

export const Root = Workspace

export const layer = WorkspaceStore.layer(reactions)
