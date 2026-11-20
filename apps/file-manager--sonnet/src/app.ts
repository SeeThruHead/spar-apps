import "./styles.css"
import { Layer } from "effect"
import { Router } from "spar"
import { FilesStore } from "./FilesStore.ts"
import { Shell } from "./Shell.tsx"

export const Root = Shell

export const layer = Layer.mergeAll(FilesStore.layer(), Router.Router.layerBrowser)
