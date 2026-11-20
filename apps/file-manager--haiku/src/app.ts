import "@spar/ui/styles.css"
import "./styles.css"
import { Layer } from "effect"
import { Router } from "spar"
import { FileStore } from "./FileStore.ts"
import { Files } from "./Files.ts"

export const Root = Files

export const layer = Layer.mergeAll(FileStore.layer(), Router.Router.layerBrowser)
