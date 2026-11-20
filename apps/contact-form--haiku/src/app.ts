import { Layer } from "effect"
import "./styles.css"
import { ContactPage } from "./ContactPage.ts"
import { ContactStore } from "./ContactStore.ts"
import { ContactServer } from "./server/ContactServer.ts"

export const Root = ContactPage

export const layer = Layer.merge(ContactStore.layer(), ContactServer.layer)
