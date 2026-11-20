import "./styles.css"
import { Editor } from "./Editor.tsx"
import { layer as storeLayer } from "./layers.ts"

export const Root = Editor

export const layer = storeLayer
