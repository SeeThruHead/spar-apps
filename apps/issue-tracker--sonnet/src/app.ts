import { Layer } from "effect"
import { Router } from "spar"
import { Shell } from "./Shell.tsx"
import { Server } from "./server/Server.ts"
import "./styles.css"

export const Root = Shell

export const layer = Layer.merge(Server.layer, Router.Router.layerBrowser)
