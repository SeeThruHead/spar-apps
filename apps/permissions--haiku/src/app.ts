import { Permissions } from "./Permissions.ts"
import { PermissionsServer } from "./server/PermissionsServer.ts"
import "./styles.css"

export const Root = Permissions

export const layer = PermissionsServer.layer
