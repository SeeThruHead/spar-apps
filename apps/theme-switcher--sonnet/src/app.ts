import "./styles.css"
import { Preferences } from "./Preferences.ts"
import { PrefsStore } from "./PrefsStore.ts"

export const Root = Preferences

export const layer = PrefsStore.layer()
