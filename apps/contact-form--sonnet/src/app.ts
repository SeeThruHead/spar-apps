import "./styles.css"
import { Contact } from "./Contact.tsx"
import { Server } from "./server/Server.ts"

export const Root = Contact

export const layer = Server.layer
