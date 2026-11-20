import "@spar/ui/styles.css"
import "./styles.css"
import { Workspace } from "./Workspace.ts"
import { WorkspaceStore, toastTimer } from "./WorkspaceStore.ts"

export const Root = Workspace

export const layer = WorkspaceStore.layer([toastTimer])
