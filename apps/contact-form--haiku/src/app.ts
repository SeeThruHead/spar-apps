import { ContactPage } from "./ContactPage.tsx"
import { ContactServer } from "./server/ContactServer.ts"
import "./styles.css"

export const Root = ContactPage

export const layer = ContactServer.layer
