import "./styles.css"
import { Contact } from "./ContactPanel.tsx"
import { ContactServer } from "./server/ContactServer.ts"

export const Root = Contact

export const layer = ContactServer.layer
