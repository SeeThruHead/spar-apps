import { Layer } from "effect"
import { Router } from "spar"
import { FilesStore } from "./FilesStore.ts"
import "./styles.css"

export { Root } from "./Root.tsx"

export const layer = Layer.mergeAll(FilesStore.layer(), Router.Router.layerBrowser)
