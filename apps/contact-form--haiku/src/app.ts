import { Layer } from "effect"
import "./styles.css"
import { ContactPage } from "./ContactPage.tsx"
import { ContactStore } from "./ContactStore.ts"
import { ContactServerLive } from "./server/ContactServer.ts"

export const Root = ContactPage

export const layer = Layer.merge(ContactStore.layer, ContactServerLive)
