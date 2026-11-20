import { PreferencesPage } from "./PreferencesPage.ts"
import { PreferencesStore, reactions } from "./PreferencesStore.ts"
import "./styles.css"

export const Root = PreferencesPage
export const layer = PreferencesStore.layer(reactions)
