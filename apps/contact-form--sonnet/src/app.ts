import { Layer } from "effect"
import "@spar/ui/styles.css"
import "./styles.css"
import { Page } from "./Contact.ts"
import { ContactStore } from "./ContactStore.ts"
import { Server } from "./server/Server.ts"

export const Root = Page

export const layer = Layer.mergeAll(ContactStore.layer(), Server.layer)
