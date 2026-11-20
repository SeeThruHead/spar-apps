import { Layer } from "effect"
import { Permissions } from "./Permissions.ts"
import { PermissionsStore, saveAfter } from "./PermissionsStore.ts"
import { Server } from "./server/Server.ts"
import "./styles.css"

export const Root = Permissions

export const layer = Layer.provide(PermissionsStore.layer([saveAfter]), Server.layer)
